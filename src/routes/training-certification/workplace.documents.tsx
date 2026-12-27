import { createFileRoute, Link } from "@tanstack/react-router";
import { Section, SectionHeading } from "@/components/site/ui-bits";
import { audienceHead } from "@/components/academy/AudiencePage";
import { INTAKE, OUTLINE } from "@/lib/academy-intake";

const TITLE = "Learner Documents: January 2027 Workplace Intake | GET Academy";
const DESC = "Joining instructions, the learner handbook, the course outline and the timetable for Basic Workplace Productivity Essentials at B18 Training Centre, Lagos.";

export const Route = createFileRoute("/training-certification/workplace/documents")({
  head: () => audienceHead("/training-certification/workplace/documents", TITLE, DESC),
  component: Page,
});

const h2 = "scroll-mt-28 text-2xl font-bold";
const h3 = "mt-6 text-lg font-bold";
const p = "mt-3 text-base leading-relaxed text-muted-foreground";
const list = "mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-muted-foreground";
const th = "border-b border-border px-3 py-2 text-left font-semibold";
const td = "border-b border-border px-3 py-2 align-top";
const toc = "font-medium text-primary underline";

function Page() {
  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <SectionHeading page eyebrow="January 2027 intake · for applicants and learners" title="Learner documents" body={`Joining instructions, the learner handbook, the course outline and the timetable for ${INTAKE.title}.`} />
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm"><a href="#joining" className={toc}>Joining instructions</a><a href="#handbook" className={toc}>Handbook</a><a href="#outline" className={toc}>Course outline</a><a href="#timetable" className={toc}>Timetable</a><Link to="/academy" className={toc}>GET Academy portal</Link></p>

        <h2 id="joining" className={`${h2} mt-10`}>Joining instructions</h2>
        <p className={p}>Come to orientation at B18 Training Centre on Monday 4 January 2027 at 10 a.m., then attend your own group's classes from 5 or 8 January. Venue: {INTAKE.venue}.</p>
        <h3 className={h3}>Bring on 4 January</h3>
        <ul className={list}><li>Your admission offer letter (printed or on your phone)</li><li>Payment confirmation email(s)</li><li>A valid ID (NIN slip, voter's card, NYSC ID or passport)</li><li>One passport photograph</li><li>A notebook and pen</li></ul>
        <h3 className={h3}>Bring to every class</h3>
        <ul className={list}><li>Your GET Academy learner ID card</li><li>A charged laptop if you have one; a smartphone is enough for most tasks, and a few shared laptops are available</li><li>An email account you can sign in to</li></ul>
        <h3 className={h3}>Orientation, 4 January</h3>
        <ul className={list}><li>9:30 Registration, document check, ID photo</li><li>10:00 Welcome from GET Academy</li><li>10:20 How the course works</li><li>10:50 Handbook and Code of Conduct</li><li>11:20 Meet your trainer; Wi-Fi and accounts</li><li>11:50 Questions and close</li></ul>
        <p className={p}>Arrive 10 minutes before class. Doors close 15 minutes after the start, and late arrival is recorded. Can't make orientation? Email <a className="underline" href={`mailto:${INTAKE.enquiries}`}>{INTAKE.enquiries}</a> before 4 January and arrive 30 minutes early for your first class.</p>

        <h2 id="handbook" className={`${h2} mt-12`}>Learner handbook</h2>
        <p className={p}>To receive your certificate you need to attend at least 6 of the 8 classes, hand in the module tasks and pass the final assessment with an overall score of 50% or more (proposed rules).</p>
        <h3 className={h3}>Attendance</h3>
        <p className={p}>Attendance is taken in the first 15 minutes. More than 15 minutes late, or leaving more than 15 minutes early, counts as half a class. If you miss a class, tell your trainer the same day and hand in that task within 7 days; you may join another group's class for the same module once. Missing 3 or more classes means no certificate for this intake, but you may transfer once to the next intake.</p>
        <h3 className={h3}>How you are assessed</h3>
        <p className={p}>Module tasks 1–7: 50%. Final CV and mock interview: 20%. Final assessment (30 multiple-choice questions): 30%. 75% and above is a distinction. Below 50%, you may resubmit up to two tasks or resit once within 14 days.</p>
        <h3 className={h3}>Your work and AI tools</h3>
        <p className={p}>Use AI tools when a task says so, and say how you used them. Handing in someone else's work, or AI output you did not check and edit, as your own breaks the Code of Conduct.</p>
        <h3 className={h3}>In the training room</h3>
        <p className={p}>Phones on silent; calls outside. No food; water in a closed bottle is fine. Use shared laptops only for course work and sign out at the end. Never type bank or BVN details into class exercises. Follow the trainer's directions in an emergency.</p>
        <p className={p}>Help: class content and attendance, your trainer · fees, group changes and letters, the Programme Coordinator at {INTAKE.enquiries} · safety or safeguarding, the Safeguarding Lead · complaints, email with the subject "Complaint" (reply within 5 working days).</p>

        <h2 id="outline" className={`${h2} mt-12`}>Course outline</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-surface"><tr><th className={th}>Week</th><th className={th}>Module</th><th className={th}>You will be able to</th><th className={th}>Module task</th></tr></thead>
            <tbody>{OUTLINE.map((m) => <tr key={m.module}><td className={td}>{m.week}</td><td className={`${td} font-semibold`}>{m.module}</td><td className={td}>{m.able}</td><td className={td}>{m.task}</td></tr>)}</tbody>
          </table>
        </div>
        <p className={p}>Free tools only: Gmail or Outlook, Google Workspace or Microsoft 365 (free versions), a free task board, a spreadsheet and a free AI assistant.</p>

        <h2 id="timetable" className={`${h2} mt-12`}>Timetable</h2>
        <p className={p}>Groups A and D 9–11 a.m. · B and E noon–2 p.m. · C and F 3–5 p.m. (WAT). Orientation for all groups: Monday 4 January, 10 a.m.</p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-surface"><tr><th className={th}>Module</th><th className={th}>Groups A, B, C (Tue &amp; Thu)</th><th className={th}>Groups D, E, F (Fri &amp; Sat)</th></tr></thead>
            <tbody>{OUTLINE.map((m) => <tr key={m.module}><td className={`${td} font-semibold`}>{m.module}</td><td className={td}>{m.tueThu}</td><td className={td}>{m.friSat}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="mt-8 flex flex-wrap gap-x-4 gap-y-2 text-sm"><Link to="/academy" search={{ tab: "apply" }} className={toc}>Apply or check my application</Link><Link to="/training-certification/policies" className={toc}>Read the policies</Link></p>
      </div>
    </Section>
  );
}
