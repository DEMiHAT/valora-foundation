import { requirePoPage } from "@/lib/po-auth";
import { repository } from "@/lib/repository";
import { getEvent } from "@/data/events";
import { notFound } from "next/navigation";
import { PoWorkspace } from "@/components/po-workspace";
import { DelegateLogoutButton } from "@/components/delegate-logout-button";
export const dynamic = "force-dynamic";
export const metadata = { title: "Presiding officer workspace", robots: { index: false, follow: false } };
export default async function PoDashboard() {
  const session = await requirePoPage();
  const repo = repository();
  const po = await repo.poByEmail(session.email);
  if (!po) notFound();
  const event = getEvent(po.event_id);
  if (!event) notFound();
  const committee = event.categories.find((c) => c.id === po.committee_id);
  if (!committee) notFound();
  const [delegates, gsession, state] = await Promise.all([
    repo.committeeDelegates(po.event_id, po.committee_id),
    repo.committeeSession(po.event_id, po.committee_id),
    repo.snapshot(),
  ]);
  const docs = (state.documents ?? []).filter(
    (d) => d.event_id === po.event_id && d.committee_id === po.committee_id
  );
  const evaluations = (state.evaluations ?? []).filter(
    (e) => e.event_id === po.event_id && e.committee_id === po.committee_id
  );
  return (
    <main id="main" className="delegate-dashboard">
      <header className="delegate-header">
        <div>
          <span className="micro-label">{committee.name} · {event.shortTitle}</span>
          <strong className="po-header-title">{po.name}</strong>
        </div>
        <DelegateLogoutButton logoutUrl="/api/po/logout" redirectUrl="/po/login" />
      </header>
      <PoWorkspace
        eventId={po.event_id}
        committeeId={po.committee_id}
        committeeDescription={committee.description}
        delegates={delegates}
        session={gsession}
        documents={docs}
        evaluations={evaluations}
      />
    </main>
  );
}
