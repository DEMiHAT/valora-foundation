import { NextResponse } from "next/server";
import { z } from "zod";
import { sameOrigin, jsonBody, errorResponse, rate } from "@/lib/http";
import { repository, appUrl } from "@/lib/repository";
import { issuePoLoginToken } from "@/lib/po-auth";
import { sendPoLoginLink } from "@/lib/po-login-email";
const schema = z.object({ email: z.string().trim().email().max(200) });
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await rate(request, "po-login", 8, 10 * 60000);
    const { email } = schema.parse(await jsonBody(request));
    const po = await repository().poByEmail(email);
    if (po && process.env.EMAIL_PROVIDER === "nodemailer") {
      const token = issuePoLoginToken(email);
      const link = appUrl() + "/api/po/verify?token=" + encodeURIComponent(token);
      await sendPoLoginLink(email, link, process.env.EMAIL_FROM!);
    }
    return NextResponse.json(
      { ok: true, message: "If that email is a registered presiding officer, a sign-in link is on its way." },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    return errorResponse(e);
  }
}
export const runtime = "nodejs";
