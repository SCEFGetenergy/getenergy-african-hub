import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getPracticePaper, markPractice } from "@/lib/academy-practice.functions";
import type { PracticeResult } from "@/lib/academy-practice";
import { INTAKE } from "@/lib/academy-intake";
import { cn } from "@/lib/utils";
import { Card, primary, secondary, small } from "./ui";

type Paper = { title: string; minutes: number; pass: number; questions: { id: string; q: string; options: string[] }[] };
const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

/** One question per screen, with a countdown; marked on the server when submitted or when time runs out. */
function Runner({ paper, onClose }: { paper: Paper; onClose: () => void }) {
  const mark = useServerFn(markPractice);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [left, setLeft] = useState(paper.minutes * 60);
  const [state, setState] = useState<"open" | "sending" | "failed">("open");
  const [result, setResult] = useState<(PracticeResult & { auto: boolean }) | null>(null);
  const latest = useRef(answers); latest.current = answers;
  const sent = useRef(false);

  const submit = useCallback(async (auto: boolean) => {
    if (sent.current) return;
    sent.current = true; setState("sending");
    try { setResult({ ...(await mark({ data: { answers: latest.current } })), auto }); }
    catch { sent.current = false; setState("failed"); }
  }, [mark]);

  useEffect(() => {
    const end = Date.now() + paper.minutes * 60000;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { clearInterval(t); void submit(true); }
    }, 1000);
    return () => clearInterval(t);
  }, [paper.minutes, submit]);

  const q = paper.questions[i];
  const done = paper.questions.filter((x) => answers[x.id]).length;
  const finish = () => {
    const open = paper.questions.length - done;
    if (window.confirm(open ? `${open} question(s) unanswered. Submit anyway?` : "Submit your answers now?")) void submit(false);
  };

  if (result) {
    return (
      <div className="corporate-content fixed inset-0 z-[80] overflow-y-auto bg-surface p-4" role="dialog" aria-label="Practice result">
        <div className="mx-auto grid max-w-xl gap-4">
          <Card>
            <h2 className="text-2xl font-bold">{result.auto ? "Time is up: your answers were submitted" : "Practice test submitted"}</h2>
            <p className="mt-3 text-5xl font-bold text-primary" data-testid="practice-score">{result.score}%</p>
            <p className="mt-2 text-base">{result.correct} of {result.total} correct. {result.passed ? "Pass (practice)" : "Below the pass mark (practice)"}. Pass mark {paper.pass}%.</p>
            <p className={cn(small, "mt-2")}>This practice test is not recorded and does not count towards any scholarship or certificate.</p>
          </Card>
          <Card>
            <h3 className="text-lg font-bold">Answers</h3>
            <ol className="mt-3 grid gap-3">
              {result.review.map((r, n) => (
                <li key={r.id} className="text-sm leading-relaxed">
                  <strong>{n + 1}. {r.q}</strong>
                  <span className={cn("mt-0.5 block", r.ok ? "text-brand-green" : "text-destructive")}>{r.ok ? "Correct" : r.yours ? `You chose: ${r.yours}` : "Not answered"}</span>
                  {r.ok ? null : <span className="block">Right answer: {r.right}</span>}
                </li>
              ))}
            </ol>
          </Card>
          <button type="button" onClick={onClose} className={cn(primary, "w-full")}>Back to my exams</button>
        </div>
      </div>
    );
  }
  if (!q) return null;
  return (
    <div className="corporate-content fixed inset-0 z-[80] flex flex-col bg-surface" role="dialog" aria-label={paper.title}>
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div className="min-w-0"><h2 className="text-lg font-bold text-primary">{paper.title}</h2><p className={small}>Practice · {paper.questions.length} questions · pass mark {paper.pass}%</p></div>
        <span role="timer" aria-label="Time left" className={cn("shrink-0 rounded-xl border border-border bg-card px-3 py-1.5 font-mono text-2xl font-bold tabular-nums", left <= 60 ? "text-destructive" : "text-primary")}>{clock(left)}</span>
      </div>
      <div className="mx-4 mt-3 h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden="true"><div className="h-full bg-brand-green transition-[width]" style={{ width: `${(100 * done) / paper.questions.length}%` }} /></div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-xl">
          <Card>
            <p className="text-sm font-semibold text-muted-foreground">Question {i + 1} of {paper.questions.length} · 1 mark · Practice</p>
            <fieldset className="mt-3">
              <legend className="text-xl! leading-snug font-normal!">{q.q}</legend>
              <div className="mt-4 grid gap-3">
                {q.options.map((o) => (
                  <label key={o} className={cn("mb-0! flex! min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 text-lg! font-normal!", answers[q.id] === o ? "border-brand-green bg-brand-green-soft" : "border-border bg-background")}>
                    <input type="radio" name={q.id} checked={answers[q.id] === o} onChange={() => setAnswers((a) => ({ ...a, [q.id]: o }))} className="size-6! min-h-0! shrink-0 p-0! accent-(--brand-green)" />
                    {o}
                  </label>
                ))}
              </div>
            </fieldset>
          </Card>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Jump to question">
            {paper.questions.map((x, n) => (
              <button key={x.id} type="button" aria-label={`Question ${n + 1}${answers[x.id] ? ", answered" : ""}`} aria-current={n === i ? "true" : undefined} onClick={() => setI(n)}
                className={cn("grid size-11 place-items-center rounded-lg border-2 text-sm font-bold", n === i ? "border-primary" : "border-border", answers[x.id] ? "bg-brand-green-soft text-brand-green" : "bg-card text-muted-foreground")}>{n + 1}</button>
            ))}
          </div>
          <p role="status" className={cn(small, "mt-3")}>{state === "sending" ? "Marking your answers…" : state === "failed" ? "We could not send your answers. Check your connection and press Submit again." : ""}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-border bg-card p-4">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className={secondary}>Previous</button>
        {i < paper.questions.length - 1 ? <button type="button" onClick={() => setI(i + 1)} className={primary}>Next</button> : <button type="button" disabled={state === "sending"} onClick={finish} className={primary}>Submit</button>}
      </div>
    </div>
  );
}

export function ExamsTab() {
  const load = useServerFn(getPracticePaper);
  const [paper, setPaper] = useState<Paper | null>(null);
  const [busy, setBusy] = useState(false), [note, setNote] = useState("");
  const start = async () => {
    setBusy(true); setNote("");
    try { setPaper(await load()); } catch { setNote("We could not load the practice test. Check your connection and try again."); }
    setBusy(false);
  };
  return (
    <div className="grid gap-4">
      {paper ? <Runner paper={paper} onClose={() => setPaper(null)} /> : null}
      <Card>
        <p className="text-sm font-semibold text-brand-green">Open now · not recorded</p>
        <h2 className="mt-1 text-2xl font-bold">Practice test</h2>
        <p className={cn(small, "mt-2")}>8 sample questions, 15 minutes, one question per screen. Try the exam screen before the real thing; you see the right answers at the end.</p>
        <button type="button" disabled={busy} onClick={() => void start()} className={cn(primary, "mt-4 w-full")}>{busy ? "Loading…" : "Start practice test"}</button>
        <p role="alert" className={small}>{note}</p>
      </Card>
      <Card>
        <p className="text-sm font-semibold text-muted-foreground">By invitation · not open on this site yet</p>
        <h2 className="mt-1 text-2xl font-bold">Scholarship exam</h2>
        <p className={cn(small, "mt-2")}>Scholarship applicants who are shortlisted are invited by email. The Academy team sends the date and how to sit the exam; it cannot be taken here yet.</p>
        <Link to="/training-certification/policies" hash="scholarships" className="mt-3 inline-flex min-h-11 items-center font-semibold text-brand-green underline">Scholarship policy and selection criteria</Link>
      </Card>
      <Card>
        <p className="text-sm font-semibold text-muted-foreground">Not open on this site yet</p>
        <h2 className="mt-1 text-2xl font-bold">Certification tests</h2>
        <p className={cn(small, "mt-2")}>Online certification tests are being prepared. Your GET Academy account already holds your programme applications, documents and certification requests.</p>
        <Link to="/academy/dashboard" className={cn(secondary, "mt-4 w-full")}>Open my Academy account</Link>
      </Card>
      <p className={small}>Questions about exams: <a className="underline" href={`mailto:${INTAKE.enquiries}`}>{INTAKE.enquiries}</a></p>
    </div>
  );
}
