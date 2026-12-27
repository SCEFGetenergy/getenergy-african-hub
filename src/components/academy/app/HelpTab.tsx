import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { HELP_CHIPS, INTAKE, helpAnswer, type HelpMore } from "@/lib/academy-intake";
import { cn } from "@/lib/utils";
import { Card, field, small } from "./ui";

const more = "font-semibold text-brand-green underline";
function ReadMore({ to }: { to: HelpMore }) {
  if (to === "policies") return <Link to="/training-certification/policies" className={more}>Read more</Link>;
  if (to === "documents") return <Link to="/training-certification/workplace/documents" className={more}>Read more</Link>;
  if (to === "login") return <Link to="/academy/login" className={more}>Sign in</Link>;
  return <Link to="/academy" search={{ tab: to }} className={more}>{to === "apply" ? "Open Apply" : "Open Exams"}</Link>;
}

export function HelpTab() {
  const [q, setQ] = useState("");
  const answer = q.trim().length > 2 ? helpAnswer(q) : null;
  const row = "flex min-h-12 items-center border-b border-border py-2 text-base font-semibold text-primary underline last:border-0";
  return (
    <div className="grid gap-4">
      <Card>
        <h2 className="text-2xl font-bold">Ask about GET Academy</h2>
        <input type="search" aria-label="Your question" placeholder="Type a question, e.g. can I get a refund?" value={q} onChange={(e) => setQ(e.target.value)} className={cn(field, "mt-3")} />
        <div className="mt-3 flex flex-wrap gap-2">
          {HELP_CHIPS.map((c) => <button key={c} type="button" onClick={() => setQ(c)} className="min-h-11 rounded-full border border-border bg-surface px-3.5 text-sm font-semibold">{c}</button>)}
        </div>
        <div role="status" aria-live="polite" className="mt-4">
          {q.trim().length > 2 ? (
            <p className="rounded-xl bg-surface p-4 text-base leading-relaxed" data-testid="help-answer">
              {answer ? <>{answer.answer} <ReadMore to={answer.more} /></> : <>No instant answer for that yet. Ask Damilola, chat with our team, or email {INTAKE.enquiries} and we will reply.</>}
            </p>
          ) : null}
        </div>
      </Card>
      <Card className="py-2">
        <Link to="/training-certification/workplace/documents" className={row}>Joining instructions, handbook, course outline and timetable</Link>
        <Link to="/training-certification/policies" className={row}>Fees and refunds, scholarships, conduct and privacy</Link>
        <Link to="/damilola" className={row}>Ask Damilola, our assistant</Link>
        <Link to="/chat" className={row}>Chat with our team</Link>
        <a href={`mailto:${INTAKE.enquiries}`} className={row}>Email {INTAKE.enquiries}</a>
        <Link to="/training-certification" className={row}>Open the full GET Academy pages</Link>
      </Card>
      <p className={small}>Fees and rules marked "proposed" are awaiting final management approval.</p>
    </div>
  );
}
