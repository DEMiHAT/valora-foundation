import Image from "next/image";
import { notFound } from "next/navigation";
import { BadgeCheck } from "lucide-react";
import { PageHero, Eyebrow } from "@/components/public";
import { repository } from "@/lib/repository";
import { getEvent } from "@/data/events";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = await repository().snapshot();
  const po = (state.presiding_officers ?? []).find((p) => p.po_id === id);
  return { title: po ? `${po.name} · Presiding Officer` : "Presiding Officer" };
}
export default async function PoProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = await repository().snapshot();
  const po = (state.presiding_officers ?? []).find((p) => p.po_id === id);
  if (!po) notFound();
  const event = getEvent(po.event_id);
  const committee = event?.categories.find((c) => c.id === po.committee_id);
  return (
    <>
      <PageHero
        eyebrow="PRESIDING OFFICER"
        title={<>{po.name}</>}
        description={`${po.designation}${committee ? ` · ${committee.name}` : ""}${event ? ` · ${event.shortTitle}` : ""}`}
      />
      <section className="section">
        <div className="container po-profile">
          <div className="po-profile-photo">
            {po.photo ? (
              <Image src={po.photo} alt={po.name} width={220} height={220} />
            ) : (
              <div className="po-profile-placeholder">{po.name[0]}</div>
            )}
            {po.verified && (
              <span className="po-verified-badge"><BadgeCheck size={16} /> Verified PO</span>
            )}
          </div>
          <div className="po-profile-body">
            <Eyebrow>MUNS ATTENDED: {po.munsAttended}</Eyebrow>
            {po.experience && <p>{po.experience}</p>}
            {po.committeesChaired.length > 0 && (
              <div className="po-profile-list">
                <span className="micro-label">COMMITTEES CHAIRED</span>
                <p>{po.committeesChaired.join(", ")}</p>
              </div>
            )}
            {po.expertise.length > 0 && (
              <div className="po-profile-list">
                <span className="micro-label">AREAS OF EXPERTISE</span>
                <p>{po.expertise.join(", ")}</p>
              </div>
            )}
            {po.awards.length > 0 && (
              <div className="po-profile-list">
                <span className="micro-label">AWARDS & ACHIEVEMENTS</span>
                <p>{po.awards.join(", ")}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
