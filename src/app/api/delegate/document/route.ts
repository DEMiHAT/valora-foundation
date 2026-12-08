import { NextResponse } from "next/server";
import { z } from "zod";
import { sameOrigin, errorResponse, rate } from "@/lib/http";
import { repository } from "@/lib/repository";
import { requireDelegateSession } from "@/lib/delegate-auth";
import { DomainError } from "@/lib/domain";
import { saveUploadBytes, MAX_UPLOAD_BYTES, ALLOWED_MIMETYPES } from "@/lib/upload-storage";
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
    const form = await request.formData();
    const input = schema.parse({
      event_id: form.get("event_id"),
      committee_id: form.get("committee_id"),
      registration_id: form.get("registration_id"),
      type: form.get("type"),
      title: form.get("title"),
      content: form.get("content") || "",
      link: form.get("link") || undefined,
    });
    const repo = repository();
    const views = await repo.delegateViews(session.email);
    if (!views.some((v) => v.registration.registration_id === input.registration_id))
      throw new DomainError("FORBIDDEN", "That registration does not belong to you.", 403);
    let fileId: string | undefined;
    const file = form.get("file");
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_UPLOAD_BYTES) throw new DomainError("TOO_LARGE", "Files must be 8MB or smaller.", 413);
      if (!ALLOWED_MIMETYPES.includes(file.type))
        throw new DomainError("FILE_TYPE", "Use a PDF, Word, image or text file.", 415);
      const meta = await repo.recordUpload({
        filename: file.name.slice(0, 200),
        mimetype: file.type,
        size: file.size,
        scope: "document",
        event_id: input.event_id,
        committee_id: input.committee_id,
        owner_registration_id: input.registration_id,
      });
      await saveUploadBytes(meta.id, Buffer.from(await file.arrayBuffer()));
      fileId = meta.id;
    }
    const document = await repo.submitDocument({ ...input, fileId });
    return NextResponse.json({ ok: true, document }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
export const runtime = "nodejs";
