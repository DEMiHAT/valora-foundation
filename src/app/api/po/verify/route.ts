import { NextResponse } from "next/server";
import { issueSignedToken, readSignedToken } from "@/lib/security";
import { poCookieName, poSessionTtl, poSecret } from "@/lib/po-auth";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const data = readSignedToken<{ email: string }>(token, poSecret());
  if (!data || typeof data.email !== "string")
    return NextResponse.redirect(new URL("/po/verify?invalid=1", url));
  const session = issueSignedToken({ email: data.email }, poSecret(), poSessionTtl);
  const response = NextResponse.redirect(new URL("/po", url));
  response.cookies.set(poCookieName, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: poSessionTtl / 1000,
  });
  return response;
}
export const runtime = "nodejs";
