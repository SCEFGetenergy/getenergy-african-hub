import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getPracticePaper, markPractice } from "@/lib/academy-practice.functions";
import { CERTIFICATION_STEPS, CREDENTIALS, SCHOLARSHIP_STEPS, canAskReview, examAskReview, examOverview, examRequest, examSave, examStart, examState, requestProblem, type ExamItem, type ExamQuestion, type ExamSitting, type StartedPaper } from "@/lib/academy-exams";
import { INTAKE, type IntakeStage } from "@/lib/academy-intake";
import type { SavedApp } from "@/lib/academy-portal";
import { cn } from "@/lib/utils";
import type { MyApplication } from "./ApplyTab";
import { ExamRunner } from "./ExamRunner";
import { Card, Label, field, primary, secondary, small } from "./ui";

type Paper = { title: string; minutes: number; pass: number; questions: { id: string; q: string; options: string[] }[] };
const POLICIES = "/training-certification/policies" as const;
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "long", year: "numeric" }) : "");

function Practice() {
  const load = useServerFn(getPracticePaper), mark = useServerFn(markPractice);
  const [paper, setPaper] = useState<Paper | null>(null);
  const [busy, setBusy] = useState(false), [note, setNote] = useState("");
  const start = async () => {
    setBusy(true); setNote("");
    try { setPaper(await load()); } catch { setNote("We could not load the practice test. Check your connection and try again."); }
    setBusy(false);
  };
  const submit = async (answers: Record<string, string>, auto: boolean) => {
    const result = await mark({ data: { answers } });
    return (
      <>
        <Card>
          <h2 className="text-2xl font-bold">{auto ? "Time is up: your answers were submitted" : "Practice test submitted"}</h2>
          <p className="mt-3 text-5xl font-bold text-primary" data-testid="practice-score">{result.score}%</p>
          <p className="mt-2 text-base">{result.correct} of {result.total} correct. {result.passed ? "Pass (practice)" : "Below the pass mark (practice)"}. Pass mark {paper?.pass ?? 60}%.</p>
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
      </>
    );
  };
  return (
    <Card>
      {paper ? <ExamRunner title={paper.title} label={`Practice · pass mark ${paper.pass}%`} seconds={paper.minutes * 60} onSubmit={submit} onClose={() => setPaper(null)}
        questions={paper.questions.map((x): ExamQuestion => ({ id: x.id, kind: "objective", marks: 1, prompt: x.q, options: x.options }))} /> : null}
      <p className="text-sm font-semibold text-brand-green">Open now · not recorded</p>
      <h2 className="mt-1 text-2xl font-bold">Practice test</h2>
      <p className={cn(small, "mt-2")}>8 sample questions, 15 minutes, one question per screen. Try the exam screen before the real thing; you see the right answers at the end.</p>
      <button type="button" disabled={busy} onClick={() => void start()} className={cn(primary, "mt-4 w-full")}>{busy ? "Loading…" : "Start practice test"}</button>
      <p role="alert" className={small}>{note}</p>
    </Card>
  );
}

function Steps({ title, steps }: { title: string; steps: readonly string[] }) {
  return (
    <details className="mt-3 rounded-xl bg-surface p-3">
      <summary className="min-h-8 cursor-pointer text-base font-semibold text-primary">{title}</summary>
      <ol className="mt-2 grid list-decimal gap-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
    </details>
  );
}

function ReviewRequest({ sitting, owner, onSent }: { sitting: ExamSitting; owner: SavedApp | null; onSent: () => void }) {
  const [open, setOpen] = useState(false), [reason, setReason] = useState(""), [busy, setBusy] = useState(false), [note, setNote] = useState("");
  if (sitting.review) {
    const r = sitting.review;
    return <p className={cn(small, "mt-2")}><strong>Review {r.status === "open" ? "requested" : r.status === "upheld" ? "closed: the result stands" : "closed: the paper was sent back for marking"}.</strong>{r.reply ? ` ${r.reply}` : r.status === "open" ? " The Academy team will reply here." : ""}</p>;
  }
  if (!canAskReview(sitting)) return null;
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 20) return setNote("Explain why you are asking for a review (at least 20 characters).");
    setBusy(true); setNote("");
    try { await examAskReview(sitting.id, reason.trim(), owner); onSent(); } catch (err) { setNote(err instanceof Error ? err.message : "Something went wrong."); }
    setBusy(false);
  };
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="mt-2 inline-flex min-h-11 items-center font-semibold text-brand-green underline">Ask for a review of this result</button>;
  return (
    <form onSubmit={(e) => void send(e)} className="mt-3 grid gap-2">
      <Label text="Why should this result be looked at again?"><textarea rows={4} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} className={cn(field, "py-3")} /></Label>
      <p role="alert" className="text-sm font-semibold text-destructive">{note}</p>
      <button type="submit" disabled={busy} className={secondary}>{busy ? "Sending…" : "Send review request"}</button>
    </form>
  );
}

function EligibilityForm({ item, onSent }: { item: ExamItem; onSent: () => void }) {
  const [name, setName] = useState(""), [basis, setBasis] = useState("course"), [statement, setStatement] = useState("");
  const [busy, setBusy] = useState(false), [note, setNote] = useState("");
  const send = async (e: FormEvent) => {
    e.preventDefault();
    const problem = requestProblem(name, basis, statement);
    if (problem) return setNote(problem);
    setBusy(true); setNote("");
    try { await examRequest(item.paper.id, name.trim(), basis, statement.trim()); onSent(); } catch (err) { setNote(err instanceof Error ? err.message : "Something went wrong."); }
    setBusy(false);
  };
  return (
    <form onSubmit={(e) => void send(e)} className="mt-3 grid gap-3" aria-label={`Ask to sit: ${item.paper.title}`}>
      <Label text="Full name (as on your ID)"><input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" className={field} /></Label>
      <fieldset>
        <legend className="text-sm! font-semibold!">How do you qualify?</legend>
        <div className="mt-1.5 grid gap-2">
          {[["course", "I have an accepted place on the course"], ["prior", "Prior learning or work experience"]].map(([value, text]) => (
            <label key={value} className={cn("mb-0! flex! min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-3.5 py-2 text-base! font-normal!", basis === value ? "border-brand-green bg-brand-green-soft" : "border-border bg-background")}>
              <input type="radio" name={`basis-${item.paper.id}`} checked={basis === value} onChange={() => setBasis(value ?? "course")} className="size-5! min-h-0! shrink-0 p-0! accent-(--brand-green)" />{text}
            </label>
          ))}
        </div>
      </fieldset>
      <Label text={basis === "prior" ? "Describe your prior learning or experience" : "Anything the team should know (optional)"}><textarea rows={3} maxLength={1000} value={statement} onChange={(e) => setStatement(e.target.value)} className={cn(field, "py-3")} /></Label>
      <p role="alert" className="text-sm font-semibold text-destructive">{note}</p>
      <button type="submit" disabled={busy} className={primary}>{busy ? "Sending…" : "Ask to sit this test"}</button>
    </form>
  );
}

/** One paper: where the candidate stands, the next action, and released results. */
function PaperCard({ item, stage, owner, reload, children }: { item: ExamItem; stage: IntakeStage | null; owner: SavedApp | null; reload: () => void; children?: ReactNode }) {
  const { paper } = item, state = examState(item, stage);
  const [run, setRun] = useState<StartedPaper | null>(null);
  const [busy, setBusy] = useState(false), [note, setNote] = useState("");
  const start = async () => {
    const resuming = item.sittings.some((s) => s.status === "open");
    if (!resuming && !window.confirm(`Start now? The ${paper.minutes}-minute clock cannot be paused, and this uses ${paper.max_attempts === 1 ? "your only attempt" : "one of your attempts"}.`)) return;
    setBusy(true); setNote("");
    try { setRun(await examStart(paper.id, owner)); } catch (err) { setNote(err instanceof Error ? err.message : "Something went wrong."); reload(); }
    setBusy(false);
  };
  const save = useCallback(async (answers: Record<string, string>) => { if (run) await examSave(run.sitting, answers, false, owner); }, [run, owner]);
  const submit = async (answers: Record<string, string>, auto: boolean) => {
    if (!run) throw new Error("No paper");
    const out = await examSave(run.sitting, answers, true, owner);
    return (
      <Card>
        <h2 className="text-2xl font-bold">{auto ? "Time is up: your paper was handed in" : "Your paper is handed in"}</h2>
        <p className="mt-3 text-base leading-relaxed">{out.late ? "The time had already ended, so only the answers saved before the deadline count. " : ""}You do not see a score yet. {paper.written_count ? "Your written answers are marked by one team member, and a second approves the result." : "A team member checks and approves the result."} It then appears in the Exams tab.</p>
      </Card>
    );
  };
  const tone = state.tone === "good" ? "border-brand-green bg-brand-green-soft" : state.tone === "bad" ? "border-destructive/40 bg-destructive/5" : "border-border bg-surface";
  return (
    <Card>
      {run ? <ExamRunner title={run.title} label={paper.kind === "scholarship" ? "Scholarship exam" : "Certification test"} questions={run.questions} seconds={run.seconds_left} initial={run.answers}
        draftKey={`getenergy:exam:${run.sitting}`} onSave={save} onSubmit={submit} onClose={() => { setRun(null); reload(); }} /> : null}
      {children}
      <p className={cn(small, "mt-2")}>{paper.minutes} minutes · {paper.objective_count} multiple-choice{paper.written_count ? ` · ${paper.written_count} written` : ""}{paper.pass_mark ? ` · pass mark ${paper.pass_mark}%` : ""} · {paper.max_attempts === 1 ? "one attempt" : `up to ${paper.max_attempts} attempts`}</p>
      <p role="status" className={cn("mt-3 rounded-xl border p-3 text-base leading-relaxed", tone)}>{state.text}</p>
      {state.action === "start" ? <button type="button" disabled={busy} onClick={() => void start()} className={cn(primary, "mt-3 w-full")}>{busy ? "Opening…" : state.label}</button> : null}
      {state.action === "request" ? <EligibilityForm item={item} onSent={reload} /> : null}
      <p role="alert" className="mt-1 text-sm font-semibold text-destructive">{note}</p>
      {item.sittings.filter((s) => s.status === "approved").map((s) => (
        <div key={s.id} className="mt-2 border-t border-border pt-2">
          <p className="text-sm"><strong>Attempt {s.attempt}: {s.score}%</strong> · approved {day(s.approved_at)}</p>
          <ReviewRequest sitting={s} owner={owner} onSent={reload} />
        </div>
      ))}
    </Card>
  );
}

function useExams(owner: SavedApp | null, enabled: boolean) {
  const [data, setData] = useState<{ stage: IntakeStage | null; items: ExamItem[] } | "sign_in" | null>(null);
  const [error, setError] = useState("");
  const ref = owner?.ref ?? "", email = owner?.email ?? "";
  const load = useCallback(async () => {
    if (!enabled) return;
    setError("");
    try { setData(await examOverview(ref ? { ref, email } : null)); } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
  }, [enabled, ref, email]);
  useEffect(() => { void load(); }, [load]);
  return { data, error, load };
}

function Scholarship({ my }: { my: MyApplication }) {
  const { data, error, load } = useExams(my.saved, !!my.saved);
  const item = data && data !== "sign_in" ? data.items[0] : undefined;
  const head = (
    <>
      <p className="text-sm font-semibold text-muted-foreground">By invitation · January 2027 intake</p>
      <h2 className="mt-1 text-2xl font-bold">Scholarship exam</h2>
      <Steps title="Who can sit it, and how results are reviewed" steps={SCHOLARSHIP_STEPS} />
      <Link to={POLICIES} hash="scholarships" className="mt-1 inline-flex min-h-11 items-center font-semibold text-brand-green underline">Scholarship policy and selection criteria</Link>
    </>
  );
  if (item && data && data !== "sign_in" && my.saved) return <PaperCard item={item} stage={data.stage} owner={my.saved} reload={() => { void load(); void my.refresh(); }}>{head}<p className="font-mono text-sm font-bold text-primary">{my.saved.ref}</p></PaperCard>;
  return (
    <Card>
      {head}
      {my.saved ? <p role="status" className={cn(small, "mt-2")}>{error || "Loading your exam status…"}</p> : (
        <>
          <p className={cn(small, "mt-2")}>The exam is tied to your January intake application. Apply, or open your application with your Application ID and email, then come back here.</p>
          <Link to="/academy" search={{ tab: "apply" }} className={cn(secondary, "mt-3 w-full")}>Open the Apply tab</Link>
        </>
      )}
    </Card>
  );
}

function Certification() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
  const { data, error, load } = useExams(null, signedIn === true);
  const items = signedIn && data && data !== "sign_in" ? data.items : [];
  return (
    <>
      <Card>
        <p className="text-sm font-semibold text-muted-foreground">Eligibility checked first · GET Academy account needed</p>
        <h2 className="mt-1 text-2xl font-bold">Certification tests</h2>
        <p className={cn(small, "mt-2")}>Online knowledge tests for three GET Academy foundation certificates. A passed test is recorded on your account; it is not a certificate on its own, and certificates are not issued on this site yet.</p>
        <Steps title="Who can sit a test, and how results are reviewed" steps={CERTIFICATION_STEPS} />
        <Link to={POLICIES} hash="exams" className="mt-1 inline-flex min-h-11 items-center font-semibold text-brand-green underline">Exam rules</Link>
        {signedIn === false ? <div className="mt-3 grid gap-3 sm:grid-cols-2"><Link to="/academy/login" className={primary}>Sign in to ask to sit a test</Link><Link to="/academy/register" className={secondary}>Create an account</Link></div> : null}
        {signedIn && !items.length ? <p role="status" className={cn(small, "mt-2")}>{error || "Loading your tests…"}</p> : null}
      </Card>
      {items.map((item) => {
        const c = CREDENTIALS[item.paper.id];
        return (
          <PaperCard key={item.paper.id} item={item} stage={null} owner={null} reload={() => void load()}>
            <h3 className="text-xl font-bold">{item.paper.title}</h3>
            {c ? <p className={cn(small, "mt-1")}>Counts towards the {c.award}. Eligibility: {c.eligibility} {c.also}</p> : null}
          </PaperCard>
        );
      })}
    </>
  );
}

export function ExamsTab({ my }: { my: MyApplication }) {
  return (
    <div className="grid gap-4">
      <Practice />
      <Scholarship my={my} />
      <Certification />
      <p className={small}>Questions about exams: <a className="underline" href={`mailto:${INTAKE.enquiries}`}>{INTAKE.enquiries}</a></p>
    </div>
  );
}
