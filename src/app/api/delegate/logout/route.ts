import { NextResponse } from "next/server";
import { sameOrigin, errorResponse } from "@/lib/http";
import { clearDelegateSession } from "@/lib/delegate-auth";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await clearDelegateSession();
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
export const runtime = "nodejs";
