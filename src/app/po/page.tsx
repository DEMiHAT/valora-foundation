import { requirePoPage } from "@/lib/po-auth";
import { repository } from "@/lib/repository";
import { getEvent } from "@/data/events";
import { notFound } from "next/navigation";
import { PoWorkspace } from "@/components/po-workspace";
import { DelegateLogoutButton } from "@/components/delegate-logout-button";
import Link from "next/link";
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
  const notifications = (state.notifications ?? []).filter(
    (n) => n.audience === "ALL_POS" || n.audience === "EVERYONE"
  );
  return (
    <main id="main" className="delegate-dashboard">
      <header className="delegate-header">
        <div>
          <span className="micro-label">{committee.name} · {event.shortTitle}</span>
          <strong className="po-header-title">{po.name}</strong>
        </div>
        <div className="po-header-actions">
          <Link href={`/po-profiles/${po.po_id}`} target="_blank" className="text-link">View public profile</Link>
          <DelegateLogoutButton logoutUrl="/api/po/logout" redirectUrl="/po/login" />
        </div>
      </header>
      {notifications.length > 0 && (
        <div className="container delegate-notifications">
          {notifications.slice(0, 3).map((n) => (
            <div className="delegate-notification" key={n.id}>
              <strong>{n.title}</strong>
              <p>{n.body}</p>
            </div>
          ))}
        </div>
      )}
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
