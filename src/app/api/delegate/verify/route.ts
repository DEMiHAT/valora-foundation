import { NextResponse } from "next/server";
import { issueSignedToken, readSignedToken } from "@/lib/security";
import { DomainError } from "@/lib/domain";
function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32)
    throw new DomainError("CONFIG", "Delegate authentication is not configured.", 503);
  return s;
}
export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const data = readSignedToken<{ email: string }>(token, secret());
  if (!data || typeof data.email !== "string")
    return NextResponse.redirect(new URL("/delegate/verify?invalid=1", url));
  const session = issueSignedToken({ email: data.email }, secret(), 30 * 24 * 60 * 60 * 1000);
  const response = NextResponse.redirect(new URL("/delegate", url));
  response.cookies.set("valora-delegate", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
  return response;
}
export const runtime = "nodejs";
