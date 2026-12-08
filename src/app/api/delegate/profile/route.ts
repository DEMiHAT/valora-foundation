import { NextResponse } from "next/server";
import { z } from "zod";
import { sameOrigin, jsonBody, errorResponse, rate } from "@/lib/http";
import { repository } from "@/lib/repository";
import { requireDelegateSession } from "@/lib/delegate-auth";
const schema = z.object({
  bio: z.string().max(1000).optional().default(""),
  photo: z.string().url().max(500).optional(),
});
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const session = await requireDelegateSession();
    await rate(request, "delegate-profile", 20, 60000);
    const { bio, photo } = schema.parse(await jsonBody(request));
    const participant = await repository().updateParticipantProfile(session.email, bio, photo);
    return NextResponse.json({ ok: true, participant }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
export const runtime = "nodejs";
