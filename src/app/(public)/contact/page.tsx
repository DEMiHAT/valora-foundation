import { Instagram, Mail, ArrowUpRight, Download } from "lucide-react";
import { PageHero, Eyebrow, TextLink } from "@/components/public";
import { foundation } from "@/data/foundation";
export const metadata = { title: "Contact" };
export default function Contact() {
  const email = process.env.CONTACT_EMAIL;
  return (
    <>
      <PageHero
        eyebrow="VALORA FOUNDATION"
        title={
          <>
            Contact Valora.
          </>
        }
        description="Questions, programme ideas and partnership enquiries."
      />
      <section className="section">
        <div className="container contact-grid">
          <div>
            <Eyebrow>CONTACT CHANNELS</Eyebrow>
            <h2>Reach the team.</h2>
            <a
              className="contact-channel"
              href={foundation.instagram}
              target="_blank"
              rel="noreferrer"
            >
              <Instagram />
              <span>
                <small>INSTAGRAM</small>@valora_foundation
              </span>
              <ArrowUpRight />
            </a>
            {email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (
              <a className="contact-channel" href={`mailto:${email}`}>
                <Mail />
                <span>
                  <small>EMAIL</small>
                  {email}
                </span>
                <ArrowUpRight />
              </a>
            )}
          </div>
          <div className="contact-note">
            <h3>
              Work with Valora
            </h3>
            <p>
              Contact the team about learning programmes, community initiatives or partnerships.
            </p>
            <TextLink href="/people">Meet our people</TextLink>
            <p>
              Registering for the Global Youth Governance Summit — Model United Nations, 8–10 January 2027?
            </p>
            <TextLink href="/mun">See committees, fees & itinerary</TextLink>
            <p>
              Is your school interested in hosting a Valora MUN conference?
            </p>
            <a
              className="text-link"
              href="/documents/valora-mun-hosting-proposal.pdf"
              download="Valora-MUN-Hosting-Proposal.pdf"
            >
              Download the MUN hosting proposal
              <Download size={18} />
            </a>
            <p className="small-note">
              If you’ve registered, include your registration reference when
              contacting the team. Please don’t share payment receipts or
              personal details in public comments.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
