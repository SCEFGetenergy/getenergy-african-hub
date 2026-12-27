import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero, Section, SectionHeading } from "@/components/site/ui-bits";
import { audienceHead } from "@/components/academy/AudiencePage";
import { INTAKE } from "@/lib/academy-intake";
import { feeLabel } from "@/lib/academy-courses";
import photo from "@/assets/academy/photos/live.jpg.asset.json";

const TITLE = "Basic Workplace Productivity Essentials: January 2027 Intake, Lagos | GET Academy";
const DESC = "A four-week classroom course in Lagos starting 4 January 2027: office productivity, business operations, marketing and AI, and career readiness. Apply online and receive an Application ID.";

export const Route = createFileRoute("/training-certification/workplace/")({
  head: () => audienceHead("/training-certification/workplace", TITLE, DESC),
  component: Page,
});

const green = "min-h-11 bg-brand-green text-brand-green-foreground hover:bg-brand-green/90";

function Page() {
  const rows = [["Tue & Thu, from 5 Jan", INTAKE.groups.slice(0, 3)], ["Fri & Sat, from 8 Jan", INTAKE.groups.slice(3)]] as const;
  return (
    <>
      <PageHero eyebrow="January 2027 intake · B18 Training Centre, Lagos" title={INTAKE.title} body={`${INTAKE.tagline} ${INTAKE.audience}`}>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg" className={green}><Link to="/training-certification/workplace/apply">Apply and choose your group</Link></Button>
          <Button asChild size="lg" variant="secondary" className="min-h-11"><Link to="/academy" search={{ tab: "apply" }}>Check my application</Link></Button>
          <Button asChild size="lg" variant="secondary" className="min-h-11"><Link to="/training-certification/workplace/documents">Learner documents</Link></Button>
        </div>
      </PageHero>

      <Section>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <dl className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {[["Starts", INTAKE.starts], ["Format", INTAKE.format], ["Venue", INTAKE.venue]].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-border border-l-4 border-l-brand-green bg-surface p-5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{k}</dt>
                <dd className="mt-1.5 text-base font-semibold text-brand-deep">{v}</dd>
              </div>
            ))}
          </dl>
          <figure>
            <img src={photo.url} alt="Instructor explaining a solar panel to a class" width={800} height={450} className="aspect-video w-full rounded-2xl object-cover" />
            <figcaption className="mt-2 text-xs text-muted-foreground">Illustrative image</figcaption>
          </figure>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading eyebrow="Eight modules" title="What you will practise" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INTAKE.practise.map((p) => (
            <article key={p.title} className="rounded-2xl border border-border bg-card p-5">
              <h3 className="text-base font-semibold text-brand-deep">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Six groups" title="Choose your group (WAT)" body="Pick a first and second choice when you apply. Your offer confirms your group." />
        <div className="mt-8 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-4 py-3">Days</th><th className="px-4 py-3">9–11 a.m.</th><th className="px-4 py-3">Noon–2 p.m.</th><th className="px-4 py-3">3–5 p.m.</th></tr>
            </thead>
            <tbody>
              {rows.map(([label, groups]) => (
                <tr key={label} className="border-t border-border">
                  <th scope="row" className="px-4 py-3 font-semibold">{label}</th>
                  {groups.map((g) => <td key={g.key} className="px-4 py-3 font-semibold text-brand-deep">Group {g.key}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section tone="surface" id="fees">
        <SectionHeading eyebrow="Fees" title="What it costs" body="Apply, then choose direct payment or apply for a full or partial scholarship. Direct-payment applicants skip the scholarship exam. Scholarship awards depend on selection and available funding." />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            [INTAKE.fees.application, "Application form", "Every applicant. Not refundable."],
            [INTAKE.fees.tuition, "School fee (tuition)", "Direct payment, after your admission offer."],
            [INTAKE.fees.exam, "Scholarship exam fee", "Only for scholarship applicants invited to the exam."],
          ].map(([fee, t, b]) => (
            <article key={String(t)} className="rounded-2xl border border-border bg-card p-5">
              <p className="text-3xl font-bold text-brand-deep">{feeLabel(Number(fee))}</p>
              <h3 className="mt-2 text-base font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{b}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 rounded-lg border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
          <strong className="text-foreground">No payment is taken on this website.</strong> Payment instructions are sent by the Academy team after you apply. Pay only into a GET Energy Trading Services account; staff will never ask you to pay into a personal account.
          Proposed refund of the school fee if you withdraw: {INTAKE.refunds.beforeOrientation}% before orientation, {INTAKE.refunds.beforeThirdClass}% before your third class, none afterwards.
          Outstanding graduates may apply for referrals to participating partners, subject to openings and partner selection. Programme Coordinator: {INTAKE.coordinator}. Enquiries: <a className="underline" href={`mailto:${INTAKE.enquiries}`}>{INTAKE.enquiries}</a>
        </p>
        <Button asChild size="lg" className={`${green} mt-6`}><Link to="/training-certification/workplace/apply">Apply now</Link></Button>
      </Section>
    </>
  );
}
