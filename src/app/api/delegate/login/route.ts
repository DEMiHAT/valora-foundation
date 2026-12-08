import { NextResponse } from "next/server";
import { z } from "zod";
import { sameOrigin, jsonBody, errorResponse, rate } from "@/lib/http";
import { repository, appUrl } from "@/lib/repository";
import { issueLoginToken } from "@/lib/delegate-auth";
import { sendDelegateLoginLink } from "@/lib/delegate-login-email";
const schema = z.object({ email: z.string().trim().email().max(200) });
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await rate(request, "delegate-login", 8, 10 * 60000);
    const { email } = schema.parse(await jsonBody(request));
    const views = await repository().delegateViews(email);
    if (views.length > 0 && process.env.EMAIL_PROVIDER === "nodemailer") {
      const token = issueLoginToken(email);
      const link = appUrl() + "/api/delegate/verify?token=" + encodeURIComponent(token);
      await sendDelegateLoginLink(email, link, process.env.EMAIL_FROM!);
    }
    return NextResponse.json(
      {
        ok: true,
        message:
          "If that email is registered with Valora, a sign-in link is on its way.",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    return errorResponse(e);
  }
}
export const runtime = "nodejs";
