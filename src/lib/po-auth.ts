import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DomainError } from "./domain";
import { issueSignedToken, readSignedToken } from "./security";
const cookieName = "valora-po";
const LOGIN_TTL = 15 * 60 * 1000;
const SESSION_TTL = 30 * 24 * 60 * 60 * 1000;
function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32)
    throw new DomainError("CONFIG", "PO authentication is not configured.", 503);
  return s;
}
function normalize(email: string) {
  return email.trim().toLowerCase();
}
export function issuePoLoginToken(email: string) {
  return issueSignedToken({ email: normalize(email) }, secret(), LOGIN_TTL);
}
export function readPoLoginToken(token: string): string | null {
  const data = readSignedToken<{ email: string }>(token, secret());
  return data && typeof data.email === "string" ? data.email : null;
}
export async function clearPoSession() {
  (await cookies()).delete(cookieName);
}
export async function getPoSession(): Promise<{ email: string } | null> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const data = readSignedToken<{ email: string }>(token, secret());
  return data && typeof data.email === "string" ? { email: data.email } : null;
}
export async function requirePoPage() {
  const s = await getPoSession();
  if (!s) redirect("/po/login");
  return s;
}
export async function requirePoSession() {
  const s = await getPoSession();
  if (!s) throw new DomainError("UNAUTHENTICATED", "Please sign in.", 401);
  return s;
}
export { cookieName as poCookieName, secret as poSecret, SESSION_TTL as poSessionTtl };
