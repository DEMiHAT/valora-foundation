import { NextResponse } from "next/server";
import { repository } from "@/lib/repository";
import { getSession } from "@/lib/auth";
import { getDelegateSession } from "@/lib/delegate-auth";
import { getPoSession } from "@/lib/po-auth";
import { readUploadBytes } from "@/lib/upload-storage";
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const repo = repository();
  const meta = await repo.getUpload(id);
  if (!meta) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const admin = await getSession();
  if (admin) return serve(id, meta.filename, meta.mimetype);

  const po = await getPoSession();
  if (po) {
    const officer = await repo.poByEmail(po.email);
    if (officer && meta.scope === "receipt" && officer.po_id === meta.owner_po_id)
      return serve(id, meta.filename, meta.mimetype);
    if (officer && meta.scope === "document" && officer.event_id === meta.event_id && officer.committee_id === meta.committee_id)
      return serve(id, meta.filename, meta.mimetype);
  }

  if (meta.scope === "document" && meta.owner_registration_id) {
    const delegate = await getDelegateSession();
    if (delegate) {
      const views = await repo.delegateViews(delegate.email);
      if (views.some((v) => v.registration.registration_id === meta.owner_registration_id))
        return serve(id, meta.filename, meta.mimetype);
    }
  }
  return NextResponse.json({ error: "You don't have access to this file." }, { status: 403 });
}
async function serve(id: string, filename: string, mimetype: string) {
  const bytes = await readUploadBytes(id);
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": mimetype,
      "Content-Disposition": `attachment; filename="${encodeURIComponent(filename)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
export const runtime = "nodejs";
