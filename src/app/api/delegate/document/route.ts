import { NextResponse } from "next/server";
import { z } from "zod";
import { sameOrigin, jsonBody, errorResponse, rate } from "@/lib/http";
import { repository } from "@/lib/repository";
import { requireDelegateSession } from "@/lib/delegate-auth";
import { DomainError } from "@/lib/domain";
const schema = z.object({
  event_id: z.string(),
  committee_id: z.string(),
  registration_id: z.string(),
  type: z.enum(["POSITION_PAPER", "WORKING_PAPER", "DRAFT_RESOLUTION", "AMENDMENT", "FINAL_RESOLUTION"]),
  title: z.string().min(1).max(200),
  content: z.string().max(20000).optional().default(""),
  link: z.string().url().max(500).optional(),
});
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const session = await requireDelegateSession();
    await rate(request, "delegate-document", 30, 60000);
    const input = schema.parse(await jsonBody(request));
    const repo = repository();
    const views = await repo.delegateViews(session.email);
    if (!views.some((v) => v.registration.registration_id === input.registration_id))
      throw new DomainError("FORBIDDEN", "That registration does not belong to you.", 403);
    const document = await repo.submitDocument(input);
    return NextResponse.json({ ok: true, document }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
export const runtime = "nodejs";
