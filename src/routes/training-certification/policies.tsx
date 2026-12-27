import { createFileRoute, Link } from "@tanstack/react-router";
import { Section, SectionHeading } from "@/components/site/ui-bits";
import { audienceHead } from "@/components/academy/AudiencePage";
import { feeLabel } from "@/lib/academy-courses";
import { INTAKE } from "@/lib/academy-intake";

const TITLE = "GET Academy Policies: Fees, Refunds, Scholarships, Conduct, Privacy";
const DESC = "GET Academy's fees and refund policy, scholarship selection criteria, learner code of conduct and safeguarding, and data privacy notice for the January 2027 intake.";

export const Route = createFileRoute("/training-certification/policies")({
  head: () => audienceHead("/training-certification/policies", TITLE, DESC),
  component: Page,
});

const h2 = "scroll-mt-28 text-2xl font-bold";
const h3 = "mt-6 text-lg font-bold";
const p = "mt-3 text-base leading-relaxed text-muted-foreground";
const list = "mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-muted-foreground";
const th = "border-b border-border px-3 py-2 text-left font-semibold";
const td = "border-b border-border px-3 py-2 align-top";
const toc = "font-medium text-primary underline";
const F = INTAKE.fees, R = INTAKE.refunds;

function Table({ head, rows, min }: { head: string[]; rows: string[][]; min: string }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-border">
      <table className={`w-full ${min} text-sm`}>
        <thead className="bg-surface"><tr>{head.map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={i === 0 ? `${td} font-semibold` : td}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Page() {
  const mail = <a className="underline" href={`mailto:${INTAKE.enquiries}`}>{INTAKE.enquiries}</a>;
  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <SectionHeading page eyebrow="GET Academy policies" title="Policies" body={'Fees and refunds, scholarships, conduct and safeguarding, and how we handle your data. Rules marked "proposed" are awaiting final management approval.'} />
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm"><a href="#fees" className={toc}>Fees and refunds</a><a href="#scholarships" className={toc}>Scholarships</a><a href="#exams" className={toc}>Exam rules</a><a href="#conduct" className={toc}>Code of conduct and safeguarding</a><a href="#privacy" className={toc}>Privacy notice</a></p>

        <h2 id="fees" className={`${h2} mt-10`}>Fees and refund policy</h2>
        <Table min="min-w-[560px]" head={["Fee", "Amount", "Refundable?"]} rows={[
          ["Application form", feeLabel(F.application), "No, except a duplicate payment or if GET Academy cancels the intake"],
          ["Scholarship exam fee", feeLabel(F.exam), "No, except a duplicate payment or if GET Academy cancels the exam"],
          ["School fee (tuition)", feeLabel(F.tuition), `Yes: ${R.beforeOrientation}% before orientation on 4 January; ${R.beforeThirdClass}% after orientation and before your third class; none from your third class (proposed)`],
        ]} />
        <ul className={list}>
          <li>The school fee covers all 8 classes, task sheets, shared laptops in class, the final assessment, one resit and the certificate. It does not cover transport, meals, your own device or data.</li>
          <li>Transfers: you may transfer once, free, to the next intake within 6 months, if you ask before your fifth class. A transfer replaces a refund.</li>
          <li>Application fee carry-over: if you were not placed because groups were full, or were not awarded a scholarship and did not enrol, you do not pay the application fee again for an intake that starts within 6 months.</li>
          <li>If GET Academy cancels or postpones: cancellation means a full refund of every fee; a postponement of more than 14 days lets you choose a full refund or the new dates.</li>
          <li>A scholarship is not cash and cannot be refunded or transferred. Refunds are paid to the account the money came from within 10 working days of approval. A learner removed for misconduct receives no refund.</li>
        </ul>
        <p className={p}>No payment is taken on this website. Pay only into a GET Energy Trading Services account, never a personal account.</p>

        <h2 id="scholarships" className={`${h2} mt-12`}>Scholarship policy and selection criteria</h2>
        <p className={p}>Scholarships pay all or part of the {feeLabel(F.tuition)} school fee: a full scholarship covers it all; a partial scholarship covers {feeLabel(F.tuition / 2)} (proposed), leaving {feeLabel(F.tuition / 2)} to pay. Awards go in rank order until the intake's funding is used.</p>
        <Table min="min-w-[560px]" head={["Criterion", "Points", "How it is judged"]} rows={[
          ["Scholarship exam", "60", `45 minutes: 30 multiple-choice questions and 2 short written answers (exam fee ${feeLabel(F.exam)}, only if invited)`],
          ["Need statement", "25", "Clarity of need and of what you can contribute, marked by two staff"],
          ["Commitment to attend", "15", "Group confirmed, attendance pledge, any clash explained"],
        ]} />
        <p className={p}>Steps: shortlisting → exam invitation → exam → ranking → award emails within 5 working days. Ties go to the higher exam score, then the earlier application. Staff never mark someone they know. You may ask for a review within 5 working days of your result. A scholarship does not guarantee a job, internship or referral. You can choose direct payment at any time and skip the exam.</p>

        <h2 id="exams" className={`${h2} mt-12`}>Exam rules: eligibility, marking and review</h2>
        <p className={p}>Exams are taken in the <Link to="/academy" search={{ tab: "exams" }} className={toc}>GET Academy portal</Link>. These rules are proposed and apply to the scholarship exam and the certification knowledge tests.</p>
        <ul className={list}>
          <li><strong>Scholarship exam:</strong> only shortlisted scholarship applicants who are invited, whose exam fee is confirmed, may sit it. One attempt.</li>
          <li><strong>Certification tests:</strong> you need a GET Academy account and must ask to sit a test. The Academy team checks that you have an accepted place on the course or approved prior learning. Up to 2 attempts; the pass mark is 70%.</li>
          <li><strong>During the exam:</strong> the clock cannot be paused. Answers are saved as you go and the paper is handed in automatically when time ends. Work alone, without notes, websites or other help.</li>
          <li><strong>Marking:</strong> multiple-choice questions are marked automatically. Written answers are marked by a team member against a marking guide, without your name.</li>
          <li><strong>Approval:</strong> you see a result only after a second team member, who did not mark your paper, approves it.</li>
          <li><strong>Review:</strong> you may ask for a review within 5 working days of your result. The team replies in the portal and either confirms the result or sends the paper back to be marked again.</li>
          <li><strong>What a pass means:</strong> a passed knowledge test is recorded on your account. It is not a certificate on its own; certificates are not issued on this site yet.</li>
        </ul>

        <h2 id="conduct" className={`${h2} mt-12`}>Learner code of conduct and safeguarding</h2>
        <h3 className={h3}>Learners agree to</h3>
        <ul className={list}><li>Arrive on time, take part and hand in their own work</li><li>Treat everyone with respect, whatever their background, religion, ethnicity, gender, disability or opinions</li><li>Use shared equipment and accounts only for course work</li><li>Keep others' details private; no photos or recordings without permission</li><li>Follow safety instructions</li></ul>
        <h3 className={h3}>Not allowed</h3>
        <ul className={list}><li>Harassment, bullying, threats or sexual comments, in person or online</li><li>Discrimination or hate speech</li><li>Theft or damage</li><li>Alcohol, drugs or weapons</li><li>Cheating, including passing off AI work as your own</li><li>Asking other learners for money or selling to them in class</li></ul>
        <h3 className={h3}>What happens</h3>
        <p className={p}>Verbal reminder (trainer) → written warning (Programme Coordinator) → suspension pending review → removal (management, after hearing the learner). Appeals in writing within 5 working days.</p>
        <p className={p}>Safeguarding: staff never stay alone behind a closed door with a learner, do not contact learners on personal social media, do not enter relationships with learners, and report any sign of abuse or harassment to the Safeguarding Lead the same day. To raise a concern, speak to your trainer or the Safeguarding Lead, or email {mail} with "Safeguarding" in the subject. If someone is in immediate danger, call 112 first. No one is punished for raising a concern in good faith.</p>

        <h2 id="privacy" className={`${h2} mt-12`}>Data privacy notice</h2>
        <p className={p}>GET Energy Trading Services Ltd, trading as GET Academy, collects only the data needed to run your application and training, under the Nigeria Data Protection Act 2023 and the Nigeria Data Protection Commission's 2025 General Application and Implementation Directive. Privacy contact: {mail}, subject "Privacy".</p>
        <Table min="min-w-[600px]" head={["Data", "Why", "Kept for"]} rows={[
          ["Name, contacts, date of birth, ID, NYSC code", "Process your application and contact you", "2 years after the intake"],
          ["Education, status, group choice, answers, need statement, exam results", "Assess applications and award scholarships fairly", "2 years after the intake"],
          ["Payment records", "Confirm fees and refunds (tax and accounting law)", "6 years"],
          ["Attendance, marks, result", "Run the course and confirm your certificate", "6 years"],
          ["Access needs, emergency contact", "Keep you safe (with your consent)", "Until the intake ends"],
          ["Class photos and video", "Publicity, only with your consent", "Until you withdraw consent"],
        ]} />
        <p className={p}>We share data only with your trainer and staff, our email and website providers under contract, and partner employers if you ask to be referred. We never sell your data. You may ask to see, correct, delete, restrict or object to the use of your data, receive a copy, or withdraw consent: email us and we reply within 30 days. You may also complain to the Nigeria Data Protection Commission (ndpc.gov.ng). Applicants under 18 need a parent's or guardian's consent.</p>
        <p className={p}>The site-wide <Link to="/policies/privacy" className="underline">privacy policy</Link> also applies.</p>
        <p className="mt-8 flex flex-wrap gap-x-4 gap-y-2 text-sm"><Link to="/academy" search={{ tab: "apply" }} className={toc}>Apply now</Link><Link to="/training-certification/workplace/documents" className={toc}>Learner documents</Link></p>
      </div>
    </Section>
  );
}
