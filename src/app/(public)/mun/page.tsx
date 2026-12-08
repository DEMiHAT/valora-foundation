import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Trophy } from "lucide-react";
import { PageHero, Eyebrow, SectionHeading, CTA } from "@/components/public";
import { mun2027 } from "@/data/mun-2027";

export const metadata = { title: "Global Youth Governance Summit — Model United Nations 2027" };

export default function Mun2027() {
  return (
    <>
      <PageHero
        eyebrow="MODEL UNITED NATIONS · 2027"
        title={<>Global Youth<br /><em>Governance Summit.</em></>}
        description={mun2027.tagline}
      />
      <section className="section">
        <div className="container">
          <div className="mun-banner">
            <Image src="/mun/gygs-banner.jpg" alt="Global Youth Governance Summit, Model United Nations 2027" width={1031} height={575} />
          </div>
          <div className="event-facts mun-facts">
            <span><CalendarDays size={18} /> {mun2027.dateRange}</span>
            <span><MapPin size={18} /> {mun2027.venue}</span>
          </div>
          <div className="mun-partners">
            {mun2027.partners.map((p) => (
              <Image key={p.name} src={p.logo} alt={p.name} width={64} height={64} />
            ))}
          </div>
          <div className="mun-register-row">
            <Link href={mun2027.registrationUrl} target="_blank" rel="noreferrer" className="button button-primary mun-register-cta">
              Register for GYGS 2027 <ArrowUpRight size={17} />
            </Link>
            <Link href="/delegate/login" className="text-link mun-dashboard-link">
              Already registered? Sign in to your dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="section initiatives-section">
        <div className="container">
          <SectionHeading eyebrow="COMMITTEES & TOPICS" title="Ten committees. Ten debates." />
          <div className="mun-committee-grid">
            {mun2027.committees.map((c, i) => (
              <div className={`mun-committee-card${c.kids ? " mun-committee-card-kids" : ""}`} key={c.id}>
                <span className="mun-committee-index">{String(i + 1).padStart(2, "0")}</span>
                <div className="mun-committee-logo">
                  <Image src={c.logo} alt={`${c.name} logo`} width={96} height={96} />
                </div>
                <div className="mun-committee-copy">
                  <span className="micro-label">
                    {c.short}
                    {c.gradeNote && <em className="mun-grade-pill">{c.gradeNote}</em>}
                  </span>
                  <strong>{c.name}</strong>
                  <p>{c.topic}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="ITINERARY" title="Three days, Avichi College." />
          <div className="mun-itinerary">
            {mun2027.itinerary.map((d) => (
              <div className="mun-day-card" key={d.day}>
                <div className="mun-day-head">
                  <strong>{d.day}</strong>
                  <span>{d.date}</span>
                  <span className="status-badge">{d.dressCode}</span>
                </div>
                <ul className="mun-timeline">
                  {d.sessions.map((s) => (
                    <li key={s.time}><span className="mun-timeline-time">{s.time}</span><span className="mun-timeline-dot" aria-hidden="true" />{s.activity}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section initiatives-section">
        <div className="container">
          <SectionHeading eyebrow="AWARD STRUCTURE" title="Recognition for every delegate." />
          <div className="mun-award-grid">
            {mun2027.awards.map((a) => (
              <div className="mun-award-card" key={a.title}>
                <Trophy size={20} className="mun-award-icon" aria-hidden="true" />
                <strong>{a.title}</strong>
                <p>{a.prize}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="REGISTRATION FEE" title="Two ways to join." />
          <div className="mun-fee-grid">
            {mun2027.fees.map((f, i) => (
              <div className={`mun-fee-card${i === 1 ? " mun-fee-card-featured" : ""}`} key={f.label}>
                {i === 1 && <span className="mun-fee-ribbon">Best value</span>}
                <span className="micro-label">{f.label}</span>
                <strong>{f.amount}</strong>
                <span className="mun-fee-note">{f.note}</span>
                <ul>
                  {f.includes.map((i) => <li key={i}>{i}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mun-fee-link">
            Register at{" "}
            <a href={mun2027.registrationUrl} target="_blank" rel="noreferrer" className="text-link">
              maduratravel.com/mun <ArrowUpRight size={16} />
            </a>
          </p>
        </div>
      </section>

      <section className="section initiatives-section">
        <div className="container">
          <SectionHeading eyebrow="CONTACT" title="Get in touch." />
          <div className="mun-contact-grid">
            {mun2027.contacts.map((c) => (
              <div className="mun-contact-card" key={c.name}>
                <strong>{c.name}</strong>
                <span>{c.role}</span>
                <a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phoneLabel}</a>
                <a href={`mailto:${c.email}`}>{c.email}</a>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CTA />
    </>
  );
}
