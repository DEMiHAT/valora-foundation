import { NextResponse } from "next/server";
import { repository } from "@/lib/repository";
import { renderCertificate } from "@/lib/certificate";
import { rate, errorResponse } from "@/lib/http";
import { DomainError } from "@/lib/domain";
export const runtime = "nodejs";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    await rate(request, "certificate-download", 20);
    const { token } = await params;
    if (!/^[a-f0-9]{64}$/.test(token))
      throw new DomainError("NOT_FOUND", "Certificate not found.", 404);
    const credential = await repository().verify(token);
    if (!credential || credential.status !== "ACTIVE")
      throw new DomainError("INVALID_CREDENTIAL", "This E-ID is invalid, revoked or expired.", 404);
    const certificate = await renderCertificate(credential);
    return new NextResponse(new Uint8Array(certificate), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${credential.credential_id}-certificate.png"`,
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
