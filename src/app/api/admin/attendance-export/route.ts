import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { repository } from "@/lib/repository";
import { errorResponse } from "@/lib/http";
function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}
export async function GET(request: Request) {
  try {
    await requireSession();
    const url = new URL(request.url);
    const eventId = url.searchParams.get("event_id") ?? "";
    const committeeId = url.searchParams.get("committee_id") ?? "";
    const repo = repository();
    const [session, delegates] = await Promise.all([
      repo.committeeSession(eventId, committeeId),
      repo.committeeDelegates(eventId, committeeId),
    ]);
    const rows = [
      ["Name", "Portfolio", "Attendance"].map(csvCell).join(","),
      ...delegates.map((d) =>
        [d.name, d.portfolio, session.attendance[d.registration_id] ?? "NOT MARKED"].map(csvCell).join(",")
      ),
    ];
    return new NextResponse(rows.join("\n"), {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="attendance-${committeeId}.csv"`,
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
export const runtime = "nodejs";
