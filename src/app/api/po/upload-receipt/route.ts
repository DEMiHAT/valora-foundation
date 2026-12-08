import { NextResponse } from "next/server";
import { sameOrigin, errorResponse, rate } from "@/lib/http";
import { repository } from "@/lib/repository";
import { requirePoSession } from "@/lib/po-auth";
import { DomainError } from "@/lib/domain";
import { saveUploadBytes, MAX_UPLOAD_BYTES, ALLOWED_MIMETYPES } from "@/lib/upload-storage";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const session = await requirePoSession();
    await rate(request, "po-upload", 30, 60000);
    const repo = repository();
    const po = await repo.poByEmail(session.email);
    if (!po) throw new DomainError("NOT_FOUND", "Presiding officer profile not found.", 404);
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0)
      throw new DomainError("MISSING_FILE", "Attach a receipt file.", 400);
    if (file.size > MAX_UPLOAD_BYTES) throw new DomainError("TOO_LARGE", "Files must be 8MB or smaller.", 413);
    if (!ALLOWED_MIMETYPES.includes(file.type))
      throw new DomainError("FILE_TYPE", "Use a PDF, Word, image or text file.", 415);
    const meta = await repo.recordUpload({
      filename: file.name.slice(0, 200),
      mimetype: file.type,
      size: file.size,
      scope: "receipt",
      event_id: po.event_id,
      committee_id: po.committee_id,
      owner_po_id: po.po_id,
    });
    await saveUploadBytes(meta.id, Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ ok: true, fileId: meta.id, fileName: meta.filename }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
export const runtime = "nodejs";
