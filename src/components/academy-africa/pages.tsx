import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { AcademyForm } from "./AcademyForm";
import { ACADEMY_CONTACT, ACADEMY_GROUPS, ACADEMY_IMAGES, ADVANCED_ID, FLAGSHIP, FLAGSHIP_ID, PARTNER_KINDS, ROADMAP, WP_OFFERED_NOW, WP_PATHWAY, WP_SPECIALISATIONS, WP_WITHHELD, type AcademyGroup } from "@/lib/academy-africa";

const chipClass = (stage: string) => /priority|available|pilot/i.test(stage) ? "chip launch" : /development|awaiting/i.test(stage) ? "chip dev" : "chip";
const wa = `https://wa.me/${ACADEMY_CONTACT.whatsapp}`;

function Figure({ src, card = false, eager = false }: { src: string; card?: boolean; eager?: boolean }) {
  return (
    <figure className={card ? "card img" : undefined}>
      <img src={src} alt="" width={640} height={360} {...(eager ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} />
      <figcaption className="cap">Illustrative image</figcaption>
    </figure>
  );
}

function GroupActions({ g }: { g: AcademyGroup }) {
  if (g.id === "workplace") return <><Link className="btn pri" to="/academy/workplace">Explore</Link><Link className="btn" to="/academy/join" search={{ interest: FLAGSHIP_ID }}>Join the Waiting List</Link></>;
  if (g.id === "energy") return <><Link className="btn" to="/academy/join" search={{ interest: g.id }}>Join the Waiting List</Link><Link className="btn" to="/academy/partner" search={{ as: "oem_partner" }}>Partner with us</Link></>;
  return <Link className="btn" to="/academy/join" search={{ interest: g.id }}>Join the Waiting List</Link>;
}

function Feature({ children, side }: { children: ReactNode; side: ReactNode }) {
  return <div className="ga-band"><div className="wrap feature"><div>{children}</div>{side}</div></div>;
}

export function HomePage() {
  return (
    <>
      <div className="ga-band"><div className="wrap ga-hero">
        <div>
          <p className="kicker">GET ACADEMY AFRICA · A subsidiary of GET Energy Trading Services Ltd.</p>
          <h1>Build the Skills of Today. Prepare for the Opportunities of Tomorrow.</h1>
          <p className="lead">Develop practical workplace, digital, entrepreneurial and technical skills for Africa's evolving economy.</p>
          <p className="ga-muted">GET Academy Africa is building a network of industry professionals, educators, equipment manufacturers and training institutions to deliver accessible, practical and industry-relevant learning opportunities across Africa.</p>
          <div className="ctas"><Link className="btn pri" to="/academy/join">Join the Waiting List</Link><Link className="btn" to="/academy/programmes">Explore Programmes</Link><Link className="btn" to="/academy/partnerships">Partner With Us</Link></div>
        </div>
        <Figure src={ACADEMY_IMAGES.hero} eager />
      </div></div>

      <div className="ga-band soft"><div className="wrap feature">
        <div>
          <p className="kicker">Featured training</p>
          <h2>Basic Workplace Productivity Essentials</h2>
          <p>The first stage of our Workplace Productivity Academy: the practical skills employers expect from day one, for graduates, job seekers, NYSC corps members in Nigeria, employees and entrepreneurs. Four professional levels are in development and also accept waiting-list registration.</p>
          <ul className="facts">{FLAGSHIP.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          <div className="ctas"><Link className="btn pri" to="/academy/join" search={{ interest: FLAGSHIP_ID }}>Join the Waiting List</Link><Link className="btn" to="/academy/workplace">Explore Workplace Productivity</Link></div>
        </div>
        <Figure src={ACADEMY_IMAGES.wp} card />
      </div></div>

      <div className="ga-band"><div className="wrap">
        <h2>Explore our five skills categories</h2>
        <p className="sub">Every category is currently waiting list only. Courses open as instructors and partners are confirmed.</p>
        <div className="grid g3">
          {ACADEMY_GROUPS.map((g) => (
            <article className="card img" key={g.id}>
              <Figure src={g.image} />
              <div className="in"><span className={chipClass(g.stage)}>{g.stage}</span><h3>{g.name}</h3><p>{g.summary}</p><p className="small">First offering: {g.offering}</p><div className="act"><GroupActions g={g} /></div></div>
            </article>
          ))}
        </div>
      </div></div>

      <div className="ga-band soft"><div className="wrap grid g2">
        <div className="card"><h3>Upcoming webinars and masterclasses</h3><p>No sessions are scheduled yet. Register and we will email you when the first free webinars and masterclasses are announced.</p><div className="act"><Link className="btn" to="/academy/join" search={{ kind: "webinar" }}>Tell me about webinars</Link></div></div>
        <div className="card"><h3>Scholarship opportunities</h3><p>No scholarships are open yet. We are seeking sponsors. Register your interest and we will tell you when a funded place opens and how to apply.</p><div className="act"><Link className="btn" to="/academy/scholarship">Register Scholarship Interest</Link></div></div>
      </div></div>

      <div className="ga-band"><div className="wrap grid g3">
        <div className="card"><h3>Become an instructor</h3><p>Lecturers, facilitators and industry professionals: help us deliver practical, job-ready training.</p><div className="act"><Link className="btn" to="/academy/partner" search={{ as: "teach" }}>Apply to Teach</Link><Link className="btn" to="/academy/partner" search={{ as: "guest_instructor" }}>Become a Guest Instructor</Link></div></div>
        <div className="card"><h3>Industry and OEM partnerships</h3><p>Equipment manufacturers and technical firms: train installers and technicians on your products with us.</p><div className="act"><Link className="btn" to="/academy/partner" search={{ as: "oem_partner" }}>Become an OEM Training Partner</Link></div></div>
        <div className="card"><h3>Corporate and government training</h3><p>Tell us what your teams need. We will propose practical training for your staff or programme.</p><div className="act"><Link className="btn" to="/academy/corporate">Request Corporate Training</Link></div></div>
      </div></div>

      <div className="ga-band soft"><div className="wrap feature">
        <div><h2>Join the waiting list</h2><p>Be first to hear when registration opens. It is free, and we will only use your details to contact you about GET Academy Africa.</p><p className="small">Prefer WhatsApp? Message us on <a href={wa} rel="noopener noreferrer" target="_blank">{ACADEMY_CONTACT.whatsappLabel}</a>.</p></div>
        <AcademyForm kind="waitlist" compact />
      </div></div>
    </>
  );
}

export function ProgrammesPage() {
  return (
    <>
      <div className="ga-band tight"><div className="wrap"><h1>Programmes</h1><p className="lead">Five skills categories, launched in stages. Join the waiting list for any programme; nothing is charged.</p></div></div>
      <div className="ga-band" style={{ paddingTop: 0 }}><div className="wrap grid">
        {ACADEMY_GROUPS.map((g) => (
          <article className="card" key={g.id} id={`grp-${g.id}`}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}><h2 style={{ margin: 0 }}>{g.name}</h2><span className={chipClass(g.stage)}>{g.stage}</span></div>
            <p>{g.summary}</p><p><strong>Initial offering:</strong> {g.offering}</p>
            {g.programmes.length ? <ul className="list">{g.programmes.map((p) => <li key={p.id}><span>{p.title}</span><span className={chipClass(p.label)}>{p.label}</span></li>)}</ul> : null}
            <div className="act"><GroupActions g={g} /></div>
          </article>
        ))}
      </div></div>
      <div className="ga-band soft"><div className="wrap"><div className="notice"><p style={{ margin: 0 }}>We add programmes and new economic sectors as instructors and technical partners come on board. Fees and start dates are published only when a programme is confirmed.</p></div></div></div>
    </>
  );
}

export function WorkplacePage() {
  return (
    <>
      <Feature side={<Figure src={ACADEMY_IMAGES.direct} card eager />}>
        <p className="kicker">Flagship training division · GET Academy Africa</p>
        <h1>Workplace Productivity Academy</h1>
        <p className="lead"><strong>From individual effectiveness to organisational excellence.</strong></p>
        <p>Develop practical skills to improve performance, efficiency, communication, leadership and business outcomes across every industry, for individuals, businesses and government institutions.</p>
        <div className="ctas">
          <a className="btn pri" href="#basic">Explore Basic Essentials</a>
          <a className="btn" href="#pathway" onClick={() => { const d = document.getElementById("pathway"); if (d instanceof HTMLDetailsElement) d.open = true; }}>View Professional Development Pathway</a>
          <Link className="btn" to="/academy/join" search={{ interest: ADVANCED_ID }}>Join the Advanced Training Waiting List</Link>
          <Link className="btn" to="/academy/corporate">Request Organisational Training</Link>
        </div>
      </Feature>

      <div className="ga-band soft"><div className="wrap">
        <h2>Professional development pathway</h2>
        <p className="sub">Five stages, introduced progressively. Every stage accepts free waiting-list registration; no programme is open for enrolment.</p>
        <details className="wp-more" id="pathway">
          <summary>See the five stages, from Basic to Level 4</summary>
          <div className="tw" tabIndex={0} role="region" aria-label="Workplace Productivity certification pathway"><table>
            <thead><tr><th scope="col">Stage</th><th scope="col">Programme</th><th scope="col">Target participants</th><th scope="col">Waiting-list status</th></tr></thead>
            <tbody>{WP_PATHWAY.map((r) => <tr key={r.stage}><td>{r.stage}</td><td>{r.programme}</td><td>{r.who}</td><td><span className={chipClass(r.status)}>{r.status}</span></td></tr>)}</tbody>
          </table></div>
          <p className="small">All five stages accept waiting-list registration. Levels 1–4 remain in development, and their professional certification names are proposed until the necessary approvals are secured. Enrolment, examinations and fees are not open for any programme.</p>
          <div className="ctas"><Link className="btn" to="/academy/join" search={{ interest: ADVANCED_ID }}>Join the Advanced Training Waiting List</Link></div>
        </details>
        <details className="wp-more">
          <summary>See the proposed industry specialisations</summary>
          <ul className="wp-spec">{WP_SPECIALISATIONS.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="small">Proposed specialist categories. Each opens only when instructors and curriculum are confirmed.</p>
        </details>
      </div></div>

      <div className="ga-band"><div className="wrap grid g2">
        <div className="card"><h3>Available now</h3><ul>{WP_OFFERED_NOW.map((x) => <li key={x}>{x}</li>)}</ul>
          <div className="act"><Link className="btn" to="/academy/join" search={{ kind: "webinar", interest: "workplace" }}>Tell me about webinars</Link><Link className="btn" to="/academy/partner" search={{ as: "teach" }}>Instructor or curriculum partner</Link><Link className="btn" to="/academy/partner" search={{ as: "certification_partner" }}>Certification body partner</Link></div></div>
        <div className="card"><h3>Not available yet</h3><p>Until instructors, curriculum validation and certification arrangements are confirmed, we do not offer:</p><ul>{WP_WITHHELD.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </div></div>

      <div className="ga-band soft" id="basic"><div className="wrap feature">
        <div>
          <p className="kicker">Basic stage · Waiting list open</p>
          <h2>Basic Workplace Productivity Essentials</h2>
          <p className="lead">16 practical skills. 4 weeks. 16 training hours. 8 practical sessions.</p>
          <p>Designed for graduates, job seekers, NYSC corps members in Nigeria, employees and entrepreneurs.</p>
          <div className="ctas"><Link className="btn pri" to="/academy/join" search={{ interest: FLAGSHIP_ID }}>Join the Waiting List</Link><Link className="btn" to="/academy/scholarship">Register Scholarship Interest</Link></div>
        </div>
        <Figure src={ACADEMY_IMAGES.wp} card />
      </div></div>
      <div className="ga-band"><div className="wrap"><h2>The 16 skills you will practise</h2>
        <div className="skills">{FLAGSHIP.skills.map(([h, items]) => <div key={h}><h3>{h}</h3><ul>{items.map((i) => <li key={i}>{i}</li>)}</ul></div>)}</div>
      </div></div>
      <div className="ga-band soft"><div className="wrap grid g2">
        <div><h2>Certificate</h2><p>{FLAGSHIP.certificate}</p></div>
        <div><h2>How it will work</h2><ol className="ga-steps"><li>Join the waiting list today. It is free.</li><li>When the programme is confirmed, we email you the dates, venue, fees and how to register.</li><li>Learn through 8 practical sessions over 4 weeks.</li><li>Complete the requirements to receive your Certificate of Completion.</li></ol></div>
      </div></div>
    </>
  );
}

export function PartnershipsPage() {
  return (
    <>
      <div className="ga-band tight"><div className="wrap"><h1>Partnerships</h1><p className="lead">We are recruiting the people and organisations who will help us deliver practical training across Africa. Every application is reviewed before we agree anything.</p></div></div>
      <div className="ga-band partners" style={{ paddingTop: 0 }}><div className="wrap"><h2>Ways to partner</h2>
        <div className="grid g4">{PARTNER_KINDS.map(([k, who, cta, what]) => <article className="card" key={k}><h3>{who}</h3><p>{what}</p><div className="act"><Link className="btn" to="/academy/partner" search={{ as: k }}>{cta}</Link></div></article>)}</div>
      </div></div>
      <div className="ga-band soft"><div className="wrap feature">
        <div><h2>Apply to partner with us</h2><p>Tell us about yourself or your organisation and how you would like to work with us. We aim to reply within 10 working days.</p><p className="small">All partnership applications are subject to review and approval. Submitting an application does not create an agreement.</p></div>
        <AcademyForm kind="partner" />
      </div></div>
    </>
  );
}

export function AboutPage() {
  return (
    <>
      <Feature side={<Figure src={ACADEMY_IMAGES.funded} card eager />}>
        <h1>About GET Academy Africa</h1>
        <p className="lead">An emerging skills development and industry training platform, and a subsidiary of GET Energy Trading Services Ltd.</p>
        <p>We help young people, workers and entrepreneurs build practical skills for Africa's evolving economy: at work, online, in business and in the growing energy and technical sectors.</p>
        <p>We are building the institution step by step: first the team of instructors and partners, then pilot workshops, then our first programmes. We will only promote certifications once they are formally approved.</p>
      </Feature>
      <div className="ga-band soft"><div className="wrap"><h2>Our roadmap</h2><p className="sub">Expansion depends on actual readiness and approvals.</p>
        <div className="tw" tabIndex={0} role="region" aria-label="Roadmap"><table><thead><tr><th scope="col">Phase</th><th scope="col">Timeline</th><th scope="col">Focus</th></tr></thead>
          <tbody>{ROADMAP.map(([p, t, f]) => <tr key={p}><td>{p}</td><td>{t}</td><td>{f}</td></tr>)}</tbody></table></div>
      </div></div>
      <div className="ga-band"><div className="wrap"><h2>What we promise</h2><ul>
        <li>We publish fees and dates only when a programme is confirmed.</li><li>We do not claim accreditation, partners or professional recognition we do not have.</li><li>We use your details only to contact you about GET Academy Africa, and you can ask us to delete them at any time.</li>
      </ul></div></div>
    </>
  );
}

export function ContactPage() {
  return (
    <Feature side={<AcademyForm kind="contact" />}>
      <h1>Contact us</h1><p className="lead">Questions about our programmes, partnerships or training for your organisation.</p>
      <ul className="list">
        <li><span>Email</span><a href={`mailto:${ACADEMY_CONTACT.email}`}>{ACADEMY_CONTACT.email}</a></li>
        <li><span>WhatsApp</span><a href={wa} rel="noopener noreferrer" target="_blank">{ACADEMY_CONTACT.whatsappLabel}</a></li>
        <li><span>Location</span><span>{ACADEMY_CONTACT.location}</span></li>
      </ul>
    </Feature>
  );
}

export function JoinPage({ interest, webinar }: { interest: string; webinar: boolean }) {
  return (
    <Feature side={<AcademyForm key={`${interest}-${webinar}`} kind={webinar ? "webinar_interest" : "waitlist"} interest={interest} />}>
      <h1>{webinar ? "Webinars and masterclasses" : "Join the waiting list"}</h1><p className="lead">Be first to hear when registration opens.</p>
      <p>It is free, and joining does not commit you to anything. We will email you the dates, venue and fees once a programme is confirmed.</p>
    </Feature>
  );
}

export function ScholarshipPage() {
  return (
    <Feature side={<AcademyForm kind="scholarship_interest" />}>
      <h1>Register scholarship interest</h1><p className="lead">No scholarships are open yet.</p>
      <p>We are working to secure sponsors. Register your interest and we will tell you when a funded place opens, who can apply and how places are chosen. Registering does not guarantee a place.</p>
      <p>Would your organisation like to fund places? <Link to="/academy/partner" search={{ as: "sponsor_scholarship" }}>Sponsor a scholarship</Link>.</p>
    </Feature>
  );
}

export function CorporatePage() {
  return (
    <Feature side={<AcademyForm kind="corporate_training" />}>
      <h1>Corporate and government training</h1><p className="lead">Practical skills training for your staff, members or programme beneficiaries.</p>
      <p>Tell us who needs training, how many people and what you want them to be able to do. We will reply with a proposal. Nothing is agreed until both sides sign.</p>
    </Feature>
  );
}

export function PartnerPage({ as }: { as: string }) {
  const p = PARTNER_KINDS.find((x) => x[0] === as);
  return (
    <Feature side={<AcademyForm key={as} kind="partner" partnerKind={p ? as : "teach"} />}>
      <h1>Partner with GET Academy Africa</h1>
      <p className="lead">{p ? `${p[2]}: ${p[3]}` : "Choose how you would like to work with us."}</p>
      <p className="small">All applications are reviewed and approved before any agreement is made.</p>
      <p><Link to="/academy/partnerships">See all partnership opportunities</Link></p>
    </Feature>
  );
}

export function PrivacyPage() {
  return (
    <div className="ga-band"><div className="wrap" style={{ maxWidth: 780 }}>
      <h1>Privacy notice</h1>
      <p>GET Academy Africa, a subsidiary of GET Energy Trading Services Ltd, collects the details you give us on this website: your name, email, phone number, country, organisation and message.</p>
      <h2>Why we use them</h2><p>Only to respond to you: to tell you when programmes or scholarships open, to review partnership and instructor applications, and to answer enquiries. We do not sell your details or use them for unrelated marketing.</p>
      <h2>How long we keep them</h2><p>Waiting-list details are kept until the programme you registered for opens, or for up to 24 months. Partnership applications are kept for as long as the partnership is being considered or is active.</p>
      <h2>Your rights</h2><p>Under the Nigeria Data Protection Act 2023 you can ask to see, correct or delete your details, or withdraw your consent, at any time. Email <a href={`mailto:${ACADEMY_CONTACT.email}`}>{ACADEMY_CONTACT.email}</a>.</p>
    </div></div>
  );
}
