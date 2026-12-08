import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DomainError } from "./domain";
import { issueSignedToken, readSignedToken } from "./security";
const cookieName = "valora-delegate";
const LOGIN_TTL = 15 * 60 * 1000;
const SESSION_TTL = 30 * 24 * 60 * 60 * 1000;
function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32)
    throw new DomainError(
      "CONFIG",
      "Delegate authentication is not configured.",
      503
    );
  return s;
}
function normalize(email: string) {
  return email.trim().toLowerCase();
}
export function issueLoginToken(email: string) {
  return issueSignedToken({ email: normalize(email) }, secret(), LOGIN_TTL);
}
export function readLoginToken(token: string): string | null {
  const data = readSignedToken<{ email: string }>(token, secret());
  return data && typeof data.email === "string" ? data.email : null;
}
export async function setDelegateSession(email: string) {
  const token = issueSignedToken({ email: normalize(email) }, secret(), SESSION_TTL);
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL / 1000,
  });
}
export async function clearDelegateSession() {
  (await cookies()).delete(cookieName);
}
export async function getDelegateSession(): Promise<{ email: string } | null> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const data = readSignedToken<{ email: string }>(token, secret());
  return data && typeof data.email === "string" ? { email: data.email } : null;
}
export async function requireDelegateSession() {
  const s = await getDelegateSession();
  if (!s) throw new DomainError("UNAUTHENTICATED", "Please sign in.", 401);
  return s;
}
export async function requireDelegatePage() {
  const s = await getDelegateSession();
  if (!s) redirect("/delegate/login");
  return s;
}
export { cookieName as delegateCookieName };
