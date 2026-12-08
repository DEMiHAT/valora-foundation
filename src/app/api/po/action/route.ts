import { NextResponse } from "next/server";
import { z } from "zod";
import { sameOrigin, jsonBody, errorResponse, rate } from "@/lib/http";
import { repository } from "@/lib/repository";
import { requirePoSession } from "@/lib/po-auth";
import { DomainError } from "@/lib/domain";

const scoreSchema = z.object({
  research: z.number().min(0).max(20),
  diplomacy: z.number().min(0).max(20),
  speaking: z.number().min(0).max(20),
  negotiation: z.number().min(0).max(20),
  resolution: z.number().min(0).max(20),
});

const schema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("gsl-add"), registration_id: z.string(), name: z.string() }),
  z.object({ type: z.literal("gsl-remove"), registration_id: z.string() }),
  z.object({ type: z.literal("gsl-reorder"), order: z.array(z.string()) }),
  z.object({ type: z.literal("gsl-next") }),
  z.object({ type: z.literal("gsl-skip"), registration_id: z.string() }),
  z.object({ type: z.literal("timer-start") }),
  z.object({ type: z.literal("timer-pause") }),
  z.object({ type: z.literal("timer-reset") }),
  z.object({ type: z.literal("timer-set"), durationMs: z.number().min(1000).max(900000) }),
  z.object({ type: z.literal("attendance"), registration_id: z.string(), status: z.enum(["PRESENT", "ABSENT"]) }),
  z.object({ type: z.literal("announcement"), body: z.string().min(1).max(2000) }),
  z.object({ type: z.literal("document-review"), document_id: z.string(), action: z.enum(["approve", "revise", "reject"]), feedback: z.string().max(2000).optional() }),
  z.object({
    type: z.literal("evaluation-save"),
    registration_id: z.string(),
    scores: scoreSchema,
    awardNomination: z.string().max(200).optional(),
    submit: z.boolean(),
  }),
  z.object({
    type: z.literal("reimbursement-submit"),
    items: z.array(z.object({
      category: z.enum(["TRAVEL", "ACCOMMODATION", "LOCAL_TRANSPORT", "OTHER"]),
      description: z.string().min(1).max(300),
      amount: z.number().min(0).max(1000000),
      receiptLink: z.string().url().max(500).optional(),
      receiptFileId: z.string().optional(),
    })).min(1),
    note: z.string().max(1000).optional(),
  }),
]).and(z.object({ event_id: z.string(), committee_id: z.string() }));

export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const session = await requirePoSession();
    await rate(request, "po-action", 120, 60000);
    const input = schema.parse(await jsonBody(request));
    const po = await repository().poByEmail(session.email);
    if (!po) throw new DomainError("NOT_FOUND", "Presiding officer profile not found.", 404);
    if (po.event_id !== input.event_id || po.committee_id !== input.committee_id)
      throw new DomainError("FORBIDDEN", "You can only manage your assigned committee.", 403);
    const repo = repository();
    let result;
    switch (input.type) {
      case "gsl-add":
        result = await repo.gslAction(input.event_id, input.committee_id, { type: "add", registration_id: input.registration_id, name: input.name }, po.name);
        break;
      case "gsl-remove":
        result = await repo.gslAction(input.event_id, input.committee_id, { type: "remove", registration_id: input.registration_id }, po.name);
        break;
      case "gsl-reorder":
        result = await repo.gslAction(input.event_id, input.committee_id, { type: "reorder", order: input.order }, po.name);
        break;
      case "gsl-next":
        result = await repo.gslAction(input.event_id, input.committee_id, { type: "next" }, po.name);
        break;
      case "gsl-skip":
        result = await repo.gslAction(input.event_id, input.committee_id, { type: "skip", registration_id: input.registration_id }, po.name);
        break;
      case "timer-start":
        result = await repo.timerAction(input.event_id, input.committee_id, { type: "start" });
        break;
      case "timer-pause":
        result = await repo.timerAction(input.event_id, input.committee_id, { type: "pause" });
        break;
      case "timer-reset":
        result = await repo.timerAction(input.event_id, input.committee_id, { type: "reset" });
        break;
      case "timer-set":
        result = await repo.timerAction(input.event_id, input.committee_id, { type: "set", durationMs: input.durationMs });
        break;
      case "attendance":
        result = await repo.setAttendance(input.event_id, input.committee_id, input.registration_id, input.status, po.name);
        break;
      case "announcement":
        result = await repo.postAnnouncement(input.event_id, input.committee_id, input.body, po.name);
        break;
      case "document-review":
        result = await repo.reviewDocument(input.document_id, input.action, input.feedback, po.name);
        break;
      case "evaluation-save":
        result = await repo.saveEvaluation({
          event_id: input.event_id,
          committee_id: input.committee_id,
          registration_id: input.registration_id,
          po_id: po.po_id,
          scores: input.scores,
          awardNomination: input.awardNomination,
          submit: input.submit,
        });
        break;
      case "reimbursement-submit":
        result = await repo.submitReimbursement({
          po_id: po.po_id,
          event_id: input.event_id,
          items: input.items,
          note: input.note,
        });
        break;
    }
    return NextResponse.json({ ok: true, result }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
export const runtime = "nodejs";
