import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { ExamQuestion } from "@/lib/academy-exams";
import { cn } from "@/lib/utils";
import { Card, field, primary, secondary, small } from "./ui";

const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
const words = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);
function readDraft(key: string | undefined): Record<string, string> {
  if (!key) return {};
  try { return (JSON.parse(localStorage.getItem(key) ?? "{}") as Record<string, string> | null) ?? {}; } catch { return {}; }
}
function writeDraft(key: string | undefined, value: Record<string, string> | null) {
  if (!key) return;
  try { if (value) localStorage.setItem(key, JSON.stringify(value)); else localStorage.removeItem(key); } catch { /* private mode: nothing is kept */ }
}

type Props = {
  title: string; label: string; questions: ExamQuestion[]; seconds: number;
  initial?: Record<string, string>;
  /** Where unsent answers are kept on this device while the paper is open. */
  draftKey?: string;
  /** Saves answers while the paper is open, so a dropped connection loses nothing. */
  onSave?: (answers: Record<string, string>) => Promise<void>;
  /** Hands the paper in and returns what to show afterwards. */
  onSubmit: (answers: Record<string, string>, auto: boolean) => Promise<ReactNode>;
  onClose: () => void;
};

/** One question per screen with a countdown. Handed in when the candidate submits or when time runs out. */
export function ExamRunner({ title, label, questions, seconds, initial, draftKey, onSave, onSubmit, onClose }: Props) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(() => initial ?? {});
  const [left, setLeft] = useState(seconds);
  const [state, setState] = useState<"open" | "sending" | "failed">("open");
  const [done, setDone] = useState<ReactNode | null>(null);
  const [saved, setSaved] = useState<"" | "saving" | "saved" | "unsaved">("");
  const latest = useRef(answers); latest.current = answers;
  const sent = useRef(false), dirty = useRef(false);
  // The clock must not restart when the parent re-renders, so the callbacks are read through refs.
  const submitRef = useRef(onSubmit); submitRef.current = onSubmit;
  const saveRef = useRef(onSave); saveRef.current = onSave;

  // Answers typed before a reload are still on this device.
  useEffect(() => { const d = readDraft(draftKey); if (Object.keys(d).length) setAnswers((a) => ({ ...a, ...d })); }, [draftKey]);

  const submit = useCallback(async (auto: boolean) => {
    if (sent.current) return;
    sent.current = true; setState("sending");
    try { const view = await submitRef.current(latest.current, auto); writeDraft(draftKey, null); setDone(view); }
    catch { sent.current = false; setState("failed"); }
  }, [draftKey]);

  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { clearInterval(t); void submit(true); }
    }, 1000);
    return () => clearInterval(t);
  }, [seconds, submit]);

  useEffect(() => {
    const t = setInterval(() => {
      const save = saveRef.current;
      if (!save || !dirty.current || sent.current) return;
      dirty.current = false; setSaved("saving");
      save(latest.current).then(() => setSaved("saved"), () => { dirty.current = true; setSaved("unsaved"); });
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const set = (id: string, value: string) => {
    setAnswers((a) => { const next = { ...a, [id]: value }; writeDraft(draftKey, next); return next; });
    dirty.current = true;
  };
  const q = questions[i];
  const answered = questions.filter((x) => (answers[x.id] ?? "").trim()).length;
  const finish = () => {
    const open = questions.length - answered;
    if (window.confirm(open ? `${open} question(s) unanswered. Submit anyway?` : "Submit your answers now?")) void submit(false);
  };

  if (done) {
    return (
      <div className="corporate-content fixed inset-0 z-[80] overflow-y-auto bg-surface p-4" role="dialog" aria-label={`${title}: submitted`}>
        <div className="mx-auto grid max-w-xl gap-4">{done}<button type="button" onClick={onClose} className={cn(primary, "w-full")}>Back to my exams</button></div>
      </div>
    );
  }
  if (!q) return null;
  return (
    <div className="corporate-content fixed inset-0 z-[80] flex flex-col bg-surface" role="dialog" aria-label={title}>
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div className="min-w-0"><h2 className="text-lg font-bold text-primary">{title}</h2><p className={small}>{label} · {questions.length} questions</p></div>
        <span role="timer" aria-label="Time left" className={cn("shrink-0 rounded-xl border border-border bg-card px-3 py-1.5 font-mono text-2xl font-bold tabular-nums", left <= 60 ? "text-destructive" : "text-primary")}>{clock(left)}</span>
      </div>
      <div className="mx-4 mt-3 h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden="true"><div className="h-full bg-brand-green transition-[width]" style={{ width: `${(100 * answered) / questions.length}%` }} /></div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-xl">
          <Card>
            <p className="text-sm font-semibold text-muted-foreground">Question {i + 1} of {questions.length} · {q.marks} mark{q.marks === 1 ? "" : "s"} · {q.kind === "written" ? "Written answer" : label}</p>
            {q.kind === "written" ? (
              <label className="mt-3 block text-xl! leading-snug font-normal!">{q.prompt}
                <textarea rows={9} maxLength={4000} value={answers[q.id] ?? ""} onChange={(e) => set(q.id, e.target.value)} className={cn(field, "mt-4 py-3 text-base")} />
                <span className={cn(small, "mt-1 block")}>{words(answers[q.id] ?? "")} words</span>
              </label>
            ) : (
              <fieldset className="mt-3">
                <legend className="text-xl! leading-snug font-normal!">{q.prompt}</legend>
                <div className="mt-4 grid gap-3">
                  {(q.options ?? []).map((o) => (
                    <label key={o} className={cn("mb-0! flex! min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 text-lg! font-normal!", answers[q.id] === o ? "border-brand-green bg-brand-green-soft" : "border-border bg-background")}>
                      <input type="radio" name={q.id} checked={answers[q.id] === o} onChange={() => set(q.id, o)} className="size-6! min-h-0! shrink-0 p-0! accent-(--brand-green)" />
                      {o}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </Card>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Jump to question">
            {questions.map((x, n) => {
              const has = !!(answers[x.id] ?? "").trim();
              return (
                <button key={x.id} type="button" aria-label={`Question ${n + 1}${has ? ", answered" : ""}`} aria-current={n === i ? "true" : undefined} onClick={() => setI(n)}
                  className={cn("grid size-11 place-items-center rounded-lg border-2 text-sm font-bold", n === i ? "border-primary" : "border-border", has ? "bg-brand-green-soft text-brand-green" : "bg-card text-muted-foreground")}>{n + 1}</button>
              );
            })}
          </div>
          <p role="status" className={cn(small, "mt-3")}>
            {state === "sending" ? "Sending your answers…" : state === "failed" ? "We could not send your answers. Check your connection and press Submit again." : saved === "saved" ? "Answers saved." : saved === "unsaved" ? "Not saved yet: check your connection. Your answers are kept on this device." : ""}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-border bg-card p-4">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className={secondary}>Previous</button>
        {i < questions.length - 1 ? <button type="button" onClick={() => setI(i + 1)} className={primary}>Next</button> : <button type="button" disabled={state === "sending"} onClick={finish} className={primary}>Submit</button>}
      </div>
    </div>
  );
}
