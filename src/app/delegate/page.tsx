import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, CalendarDays, MapPin, QrCode, FileText } from "lucide-react";
import { requireDelegatePage } from "@/lib/delegate-auth";
import { repository } from "@/lib/repository";
import { getEvent, eventDate } from "@/data/events";
import { DelegateLogoutButton } from "@/components/delegate-logout-button";
import { DelegateDocumentForm } from "@/components/delegate-document-form";
import { DelegateProfileForm } from "@/components/delegate-profile-form";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Delegate dashboard",
  robots: { index: false, follow: false },
};
function statusLabel(status: string) {
  return status
    .toLowerCase()
    .split("_")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}
export default async function DelegateDashboard() {
  const session = await requireDelegatePage();
  const repo = repository();
  const [views, state] = await Promise.all([repo.delegateViews(session.email), repo.snapshot()]);
  const notifications = (state.notifications ?? []).filter(
    (n) => n.audience === "ALL_DELEGATES" || n.audience === "EVERYONE"
  );
  const committeePanels = await Promise.all(
    views
      .filter((v) => v.allocation)
      .map(async (v) => {
        const gsession = await repo.committeeSession(v.registration.event_id, v.allocation!.committee_id);
        const ownDocs = (state.documents ?? []).filter(
          (d) => d.registration_id === v.registration.registration_id
        );
        const position = gsession.gsl.findIndex((g) => g.registration_id === v.registration.registration_id);
        return { registrationId: v.registration.registration_id, gsession, ownDocs, position };
      })
  );
  return (
    <main id="main" className="delegate-dashboard">
      <header className="delegate-header">
        <Link href="/" className="brand">
          <Image src="/brand/crest.png" alt="Valora crest" width={44} height={41} />
          <span>
            VALORA<small>FOUNDATION</small>
          </span>
        </Link>
        <DelegateLogoutButton />
      </header>
      <div className="container delegate-body">
        <span className="micro-label">DELEGATE DASHBOARD</span>
        <h1>
          Welcome back, <em>{views[0]?.participant.name ?? "delegate"}.</em>
        </h1>
        <p className="delegate-email">{session.email}</p>
        <DelegateProfileForm bio={views[0]?.participant.bio} photo={views[0]?.participant.photo} />

        {notifications.length > 0 && (
          <div className="delegate-notifications">
            {notifications.slice(0, 3).map((n) => (
              <div className="delegate-notification" key={n.id}>
                <strong>{n.title}</strong>
                <p>{n.body}</p>
              </div>
            ))}
          </div>
        )}

        <section className="delegate-section">
          <h2>My conferences</h2>
          {views.length === 0 ? (
            <div className="public-empty-state">
              <p>
                No registrations found for this email yet. Once you register
                for a Valora conference, it will appear here.
              </p>
              <Link href="/mun" className="button button-primary">
                Explore GYGS 2027 <ArrowUpRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="delegate-conference-grid">
              {views.map((v) => {
                const event = getEvent(v.registration.event_id);
                return (
                  <article className="delegate-conference-card" key={v.registration.registration_id}>
                    <span className="micro-label">{event?.shortTitle ?? v.registration.event_id}</span>
                    <strong>{event?.title ?? "Conference"}</strong>
                    {event && (
                      <div className="event-facts">
                        <span><CalendarDays size={15} /> {eventDate(event)}</span>
                        <span><MapPin size={15} /> {event.venue}</span>
                      </div>
                    )}
                    <div className="delegate-status-row">
                      <span className="status-badge">
                        {statusLabel(v.registration.registration_status)}
                      </span>
                      <span className="status-badge">
                        {statusLabel(v.registration.payment_status)}
                      </span>
                    </div>
                    {v.allocation && (
                      <p className="delegate-allocation">
                        <strong>{v.allocation.committee}</strong> · {v.allocation.portfolio}
                      </p>
                    )}
                    {v.credential && (
                      <div className="delegate-credential-links">
                        <Link
                          className="text-link delegate-id-link"
                          href={`/verify/${v.credential.credential_id}?token=${v.credential.token}`}
                        >
                          <QrCode size={16} /> View my Valora E-ID
                        </Link>
                        <a
                          className="text-link delegate-id-link"
                          href={`/api/certificate/${v.credential.token}`}
                        >
                          <FileText size={16} /> Download certificate
                        </a>
                      </div>
                    )}
                    {v.allocation && (() => {
                      const panel = committeePanels.find((p) => p.registrationId === v.registration.registration_id);
                      if (!panel) return null;
                      const { gsession, ownDocs, position } = panel;
                      return (
                        <div className="delegate-committee-panel">
                          {position >= 0 && (
                            <p className="delegate-gsl-position">
                              Speakers list: <strong>{gsession.gsl[position].status}</strong>
                              {gsession.gsl[position].status === "QUEUED" &&
                                ` · ${gsession.gsl.slice(0, position).filter((g) => g.status === "QUEUED").length} ahead of you`}
                            </p>
                          )}
                          {gsession.announcements[0] && (
                            <p className="delegate-announcement">
                              <span className="micro-label">LATEST ANNOUNCEMENT</span>
                              {gsession.announcements[0].body}
                            </p>
                          )}
                          <div className="delegate-doc-list">
                            {ownDocs.map((d) => (
                              <div className="delegate-doc-row" key={d.document_id}>
                                <FileText size={14} />
                                <span>{d.title}</span>
                                {d.fileId && (
                                  <a href={`/api/files/${d.fileId}`} className="text-link">{d.fileName ?? "file"}</a>
                                )}
                                <span className="status-badge">{d.status}</span>
                              </div>
                            ))}
                          </div>
                          <DelegateDocumentForm
                            eventId={v.registration.event_id}
                            committeeId={v.allocation.committee_id}
                            registrationId={v.registration.registration_id}
                          />
                        </div>
                      );
                    })()}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
