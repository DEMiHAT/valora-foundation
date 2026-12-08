import { NextResponse } from "next/server";
import { z } from "zod";
import { sameOrigin, jsonBody, errorResponse, rate } from "@/lib/http";
import { requireSession } from "@/lib/auth";
import { repository } from "@/lib/repository";

const schema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("po-save"),
    action: z.enum(["create", "update"]),
    po_id: z.string().optional(),
    name: z.string().min(1).max(200),
    email: z.string().email(),
    photo: z.string().max(500).optional(),
    designation: z.string().min(1).max(200),
    event_id: z.string(),
    committee_id: z.string(),
    munsAttended: z.number().min(0).max(999),
    committeesChaired: z.array(z.string()),
    experience: z.string().max(2000),
    awards: z.array(z.string()),
    expertise: z.array(z.string()),
    verified: z.boolean(),
  }),
  z.object({ type: z.literal("po-delete"), po_id: z.string() }),
  z.object({ type: z.literal("evaluation-lock"), evaluation_id: z.string() }),
  z.object({ type: z.literal("evaluation-award-toggle"), evaluation_id: z.string() }),
  z.object({ type: z.literal("reimbursement-decide"), reimbursement_id: z.string(), action: z.enum(["approve", "reject", "paid"]) }),
  z.object({
    type: z.literal("notification-post"),
    audience: z.enum(["ALL_DELEGATES", "ALL_POS", "EVERYONE"]),
    title: z.string().min(1).max(200),
    body: z.string().min(1).max(2000),
  }),
  z.object({ type: z.literal("notification-delete"), notification_id: z.string() }),
]);

export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const session = await requireSession();
    await rate(request, "admin-committee", 60, 60000);
    const input = schema.parse(await jsonBody(request));
    const repo = repository();
    let result;
    if (input.type === "po-save") {
      result = await repo.poCommand(
        {
          action: input.action,
          po_id: input.po_id,
          name: input.name,
          email: input.email,
          photo: input.photo,
          designation: input.designation,
          event_id: input.event_id,
          committee_id: input.committee_id,
          munsAttended: input.munsAttended,
          committeesChaired: input.committeesChaired,
          experience: input.experience,
          awards: input.awards,
          expertise: input.expertise,
          verified: input.verified,
        },
        session.username
      );
    } else if (input.type === "po-delete") {
      result = await repo.poCommand({ action: "delete", po_id: input.po_id }, session.username);
    } else if (input.type === "evaluation-lock") {
      result = await repo.lockEvaluation(input.evaluation_id, session.username);
    } else if (input.type === "evaluation-award-toggle") {
      result = await repo.toggleAward(input.evaluation_id, session.username);
    } else if (input.type === "notification-post") {
      result = await repo.postNotification(input.audience, input.title, input.body, session.username);
    } else if (input.type === "notification-delete") {
      result = await repo.deleteNotification(input.notification_id, session.username);
    } else {
      result = await repo.decideReimbursement(input.reimbursement_id, input.action, session.username);
    }
    return NextResponse.json({ ok: true, result }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
export const runtime = "nodejs";
