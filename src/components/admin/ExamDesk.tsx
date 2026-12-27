import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { rankScholarship, scholarshipPoints } from "@/lib/academy-exams";
import { STAGE_LABEL, type IntakeStage } from "@/lib/academy-intake";

type Paper = { id: string; kind: string; title: string; minutes: number; pass_mark: number; objective_count: number; written_count: number; is_open: boolean };
type Question = { id: string; paper_id: string; kind: string; prompt: string; options: string[] | null; answer: string | null; marks: number; model_answer: string | null; guide: string | null };
type Entry = { id: string; paper_id: string; full_name: string; email: string | null; basis: string; statement: string; status: string; team_note: string | null; created_at: string };
type Sitting = {
  id: string; paper_id: string; intake_id: string | null; entry_id: string | null; attempt: number; status: string; submitted_at: string | null;
  questions: { id: string; kind: string; marks: number; prompt: string }[]; answers: Record<string, string>;
  objective_marks: number | null; objective_total: number | null; written_marks: Record<string, number> | null; written_score: number | null; written_total: number | null;
  marked_by: string | null; score: number | null;
};
type Review = { id: string; sitting_id: string; reason: string; status: string; reply: string | null; created_at: string };
type Intake = { id: string; reference: string; stage: IntakeStage; commitment_score: number | null; created_at: string; service_requests: { contact_name: string; details: Record<string, unknown> | null } | null; academy_intake_need_marks: { marker: string; marks: number }[] };

const input = "min-h-11 rounded-md border border-input bg-background px-2 text-sm";
const box = "mt-3 divide-y divide-border rounded-xl border border-border bg-card px-4";
const h3 = "mt-8 text-lg font-bold";
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "");
/** Candidates are shown by a paper code, not by name, while their work is marked. */
const code = (s: { id: string }) => `Paper ${s.id.slice(0, 8).toUpperCase()}`;
const WHY: Record<string, string> = {
  same_person: "You marked this paper, so a different team member must approve it.", not_marked: "Mark the written answers first.", invalid: "Check what you entered.",
  not_found: "This record is no longer available.", not_markable: "This paper cannot be marked now.",
};

async function load() {
  const [papers, questions, entries, sittings, reviews, intake, me] = await Promise.all([
    supabase.from("academy_exam_papers").select("id,kind,title,minutes,pass_mark,objective_count,written_count,is_open").order("sort"),
    supabase.from("academy_exam_questions").select("id,paper_id,kind,prompt,options,answer,marks,model_answer,guide").eq("active", true).order("id"),
    supabase.from("academy_exam_entries").select("id,paper_id,full_name,email,basis,statement,status,team_note,created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("academy_exam_sittings").select("id,paper_id,intake_id,entry_id,attempt,status,submitted_at,questions,answers,objective_marks,objective_total,written_marks,written_score,written_total,marked_by,score").neq("status", "open").order("submitted_at", { ascending: false }).limit(300),
    supabase.from("academy_exam_reviews").select("id,sitting_id,reason,status,reply,created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("academy_intake").select("id,reference,stage,commitment_score,created_at,service_requests(contact_name,details),academy_intake_need_marks(marker,marks)").order("created_at").limit(500),
    supabase.auth.getUser(),
  ]);
  const failed = [papers, questions, entries, sittings, reviews, intake].find((r) => r.error);
  if (failed?.error) throw failed.error;
  return {
    papers: (papers.data ?? []) as Paper[], questions: (questions.data ?? []) as unknown as Question[], entries: (entries.data ?? []) as Entry[],
    sittings: (sittings.data ?? []) as unknown as Sitting[], reviews: (reviews.data ?? []) as Review[], intake: (intake.data ?? []) as unknown as Intake[], me: me.data.user?.id ?? "",
  };
}
type Data = Awaited<ReturnType<typeof load>>;

function useAct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (run: () => PromiseLike<{ data: unknown; error: unknown }>) => {
      const { data, error } = await run();
      if (error) throw new Error("The change was not saved. Try again.");
      const status = (data as { status?: string } | null)?.status;
      if (status && status !== "ok") throw new Error(WHY[status] ?? "The change was not saved.");
    },
    onSuccess: () => { toast.success("Saved"); void qc.invalidateQueries({ queryKey: ["admin-exams"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
}

function Papers({ d }: { d: Data }) {
  const act = useAct();
  return (
    <ul className={box}>
      {d.papers.map((p) => {
        const qs = d.questions.filter((q) => q.paper_id === p.id);
        return (
          <li key={p.id} className="py-4 text-sm">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <p><strong>{p.title}</strong><br /><span className="text-muted-foreground">{p.minutes} min · draws {p.objective_count} of {qs.filter((q) => q.kind === "objective").length} multiple-choice{p.written_count ? ` and ${p.written_count} of ${qs.filter((q) => q.kind === "written").length} written` : ""}{p.pass_mark ? ` · pass ${p.pass_mark}%` : ""}</span></p>
              <Button variant={p.is_open ? "outline" : "default"} className="min-h-11" disabled={act.isPending} onClick={() => act.mutate(() => supabase.from("academy_exam_papers").update({ is_open: !p.is_open }).eq("id", p.id))}>{p.is_open ? "Open: close it" : "Closed: open it"}</Button>
            </div>
            <details className="mt-2">
              <summary className="min-h-8 cursor-pointer font-semibold text-primary">Review the {qs.length} questions and answers</summary>
              <ol className="mt-2 grid list-decimal gap-2 pl-5">
                {qs.map((q) => <li key={q.id}>{q.prompt}<br /><span className="text-muted-foreground">{q.kind === "objective" ? `Answer: ${q.answer} · Other options: ${(q.options ?? []).filter((o) => o !== q.answer).join(" | ")}` : `Written, ${q.marks} marks. Guide: ${q.guide ?? "—"}`}</span></li>)}
              </ol>
            </details>
          </li>
        );
      })}
    </ul>
  );
}

function EntryRow({ e, paper }: { e: Entry; paper: string }) {
  const act = useAct();
  const [note, setNote] = useState(e.team_note ?? "");
  const decide = (eligible: boolean) => {
    if (!eligible && !note.trim()) return void toast.error("Write the reason, so the learner knows what is missing.");
    act.mutate(() => supabase.rpc("academy_exam_decide_entry", { p_entry: e.id, p_eligible: eligible, p_note: note }));
  };
  return (
    <li className="grid gap-3 py-4 text-sm lg:grid-cols-2">
      <div className="min-w-0">
        <p><strong>{e.full_name}</strong> · {e.email ?? "no email"} · {when(e.created_at)}</p>
        <p>{paper}</p>
        <p className="text-muted-foreground">Says: {e.basis === "course" ? "accepted place on the course" : "prior learning or experience"}{e.statement ? `. "${e.statement}"` : ""}</p>
        <p className="font-semibold">{e.status === "requested" ? "Waiting for a decision" : e.status === "eligible" ? "Eligible" : "Not eligible"}</p>
      </div>
      <div className="grid gap-2">
        <label className="grid gap-1 text-xs">Note to the learner (needed when not eligible)<input className={input} value={note} maxLength={500} onChange={(ev) => setNote(ev.target.value)} /></label>
        <div className="grid grid-cols-2 gap-2">
          <Button className="min-h-11" disabled={act.isPending || e.status === "eligible"} onClick={() => decide(true)}>Eligible</Button>
          <Button variant="outline" className="min-h-11" disabled={act.isPending || e.status === "not_eligible"} onClick={() => decide(false)}>Not eligible</Button>
        </div>
      </div>
    </li>
  );
}

function MarkRow({ s, d }: { s: Sitting; d: Data }) {
  const act = useAct();
  const written = s.questions.filter((q) => q.kind === "written");
  const [marks, setMarks] = useState<Record<string, string>>(() => Object.fromEntries(written.map((q) => [q.id, s.written_marks?.[q.id] === undefined ? "" : String(s.written_marks[q.id])])));
  const send = () => {
    const out: Record<string, number> = {};
    for (const q of written) {
      const n = Number(marks[q.id]);
      if ((marks[q.id] ?? "") === "" || !Number.isInteger(n) || n < 0 || n > q.marks) return void toast.error(`Give each answer a whole mark from 0 to ${q.marks}.`);
      out[q.id] = n;
    }
    act.mutate(() => supabase.rpc("academy_exam_mark", { p_sitting: s.id, p_marks: out }));
  };
  return (
    <li className="py-4 text-sm">
      <p><strong>{code(s)}</strong> · {d.papers.find((p) => p.id === s.paper_id)?.title} · handed in {when(s.submitted_at)}</p>
      {written.map((q) => {
        const bank = d.questions.find((x) => x.id === q.id);
        return (
          <div key={q.id} className="mt-3 rounded-md bg-surface p-3">
            <p className="font-semibold">{q.prompt}</p>
            <p className="mt-2 whitespace-pre-wrap break-words">{s.answers[q.id] || "(no answer)"}</p>
            <p className="mt-2 text-muted-foreground"><strong>Model answer:</strong> {bank?.model_answer ?? "—"}</p>
            <p className="text-muted-foreground"><strong>Marking guide:</strong> {bank?.guide ?? "—"}</p>
            <label className="mt-2 grid max-w-40 gap-1 text-xs">Marks out of {q.marks}<input className={input} inputMode="numeric" value={marks[q.id] ?? ""} onChange={(e) => setMarks({ ...marks, [q.id]: e.target.value.replace(/\D/g, "") })} /></label>
          </div>
        );
      })}
      <Button className="mt-3 min-h-11" disabled={act.isPending} onClick={send}>{s.status === "marked" ? "Change my marks" : "Save marks"}</Button>
    </li>
  );
}

function ApproveRow({ s, d }: { s: Sitting; d: Data }) {
  const act = useAct();
  const mine = !!s.marked_by && s.marked_by === d.me;
  const total = (s.objective_total ?? 0) + (s.written_total ?? 0), got = (s.objective_marks ?? 0) + (s.written_score ?? 0);
  return (
    <li className="grid gap-3 py-4 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <p><strong>{code(s)}</strong> · {d.papers.find((p) => p.id === s.paper_id)?.title} · attempt {s.attempt}<br />
        <span className="text-muted-foreground">Multiple-choice {s.objective_marks} of {s.objective_total}{s.written_total ? ` · written ${s.written_score} of ${s.written_total}` : " · marked automatically"} · provisional {total ? Math.round((100 * got) / total) : 0}%</span>
        {mine ? <><br /><span className="font-semibold">You marked this paper, so a different team member must approve it.</span></> : null}</p>
      <Button className="min-h-11" disabled={act.isPending || mine} onClick={() => act.mutate(() => supabase.rpc("academy_exam_approve", { p_sitting: s.id }))}>Approve and release result</Button>
    </li>
  );
}

function ReviewRow({ r, d }: { r: Review; d: Data }) {
  const act = useAct();
  const [reply, setReply] = useState("");
  const s = d.sittings.find((x) => x.id === r.sitting_id);
  const close = (remark: boolean) => {
    if (reply.trim().length < 5) return void toast.error("Write a short reply for the candidate.");
    act.mutate(() => supabase.rpc("academy_exam_close_review", { p_review: r.id, p_remark: remark, p_reply: reply }));
  };
  return (
    <li className="py-4 text-sm">
      <p><strong>{s ? code(s) : "Paper"}</strong> · {d.papers.find((p) => p.id === s?.paper_id)?.title} · result {s?.score ?? "—"}% · asked {when(r.created_at)}</p>
      <p className="mt-1 whitespace-pre-wrap break-words">"{r.reason}"</p>
      <label className="mt-2 grid gap-1 text-xs">Reply to the candidate<textarea className={`${input} py-2`} rows={2} maxLength={1000} value={reply} onChange={(e) => setReply(e.target.value)} /></label>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Button variant="outline" className="min-h-11" disabled={act.isPending} onClick={() => close(false)}>The result stands</Button>
        <Button className="min-h-11" disabled={act.isPending} onClick={() => close(true)}>Send back for marking again</Button>
      </div>
    </li>
  );
}

function ScholarRow({ row, rank, d }: { row: Intake & { score: ReturnType<typeof scholarshipPoints>; appliedAt: string }; rank: number | null; d: Data }) {
  const act = useAct();
  const own = row.academy_intake_need_marks.find((m) => m.marker === d.me);
  const [need, setNeed] = useState(own ? String(own.marks) : ""), [commit, setCommit] = useState(row.commitment_score === null ? "" : String(row.commitment_score));
  const details = row.service_requests?.details ?? {};
  const saveNeed = () => { const n = Number(need); if (need === "" || n > 25) return void toast.error("Need statement: 0 to 25."); act.mutate(() => supabase.rpc("academy_intake_mark_need", { p_intake: row.id, p_marks: n })); };
  const saveCommit = () => { const n = Number(commit); if (commit === "" || n > 15) return void toast.error("Commitment: 0 to 15."); act.mutate(() => supabase.from("academy_intake").update({ commitment_score: n }).eq("id", row.id)); };
  const s = row.score;
  return (
    <li className="grid gap-3 py-4 text-sm lg:grid-cols-2">
      <div className="min-w-0">
        <p><strong>{rank ? `#${rank} · ` : ""}{row.reference}</strong> · {row.service_requests?.contact_name ?? "Unknown"} · {STAGE_LABEL[row.stage]}</p>
        <p className="text-muted-foreground">{String(details["route"] ?? "")} · asked for {String(details["group1"] ?? "—")}</p>
        <p className="mt-1 whitespace-pre-wrap break-words">Need statement: "{String(details["support"] ?? "")}"</p>
        <p className="mt-1 font-semibold">Exam {s.exam ?? "—"} / 60 · Need {s.need ?? `— (${row.academy_intake_need_marks.length} of 2 marks in)`} / 25 · Commitment {s.commitment ?? "—"} / 15 · Total {s.total ?? "incomplete"}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 self-start text-xs">
        <label className="grid gap-1">My need mark (0–25)<input className={input} inputMode="numeric" value={need} onChange={(e) => setNeed(e.target.value.replace(/\D/g, ""))} /></label>
        <Button variant="outline" className="min-h-11 self-end" disabled={act.isPending} onClick={saveNeed}>Save need mark</Button>
        <label className="grid gap-1">Commitment (0–15)<input className={input} inputMode="numeric" value={commit} onChange={(e) => setCommit(e.target.value.replace(/\D/g, ""))} /></label>
        <Button variant="outline" className="min-h-11 self-end" disabled={act.isPending} onClick={saveCommit}>Save commitment</Button>
      </div>
    </li>
  );
}

/** Team view of Academy exams: open papers, decide eligibility, mark, approve, answer reviews and rank scholarship applicants. */
export function ExamDesk() {
  const { data: d, isLoading, error } = useQuery({ queryKey: ["admin-exams"], queryFn: load });
  if (isLoading) return <p className="text-sm">Loading…</p>;
  if (error || !d) return <p role="alert" className="text-sm text-destructive">We could not load the exams.</p>;
  const title = (id: string) => d.papers.find((p) => p.id === id)?.title ?? id;
  const toMark = d.sittings.filter((s) => (s.status === "submitted" || (s.status === "marked" && s.marked_by === d.me)) && (s.written_total ?? 0) > 0);
  const toApprove = d.sittings.filter((s) => s.status === "marked");
  const openReviews = d.reviews.filter((r) => r.status === "open");
  const scholars = rankScholarship(d.intake.filter((r) => /scholarship/i.test(String(r.service_requests?.details?.["route"] ?? ""))).map((r) => {
    const sitting = d.sittings.find((s) => s.intake_id === r.id && s.status === "approved");
    return { ...r, appliedAt: r.created_at, score: scholarshipPoints(sitting?.score ?? null, r.academy_intake_need_marks.map((m) => m.marks), r.commitment_score) };
  }));
  const none = (text: string) => <p className="mt-3 text-sm text-muted-foreground">{text}</p>;
  return (
    <section>
      <h2 className="text-2xl font-bold">Academy exams</h2>
      <p className="mt-2 text-sm text-muted-foreground">Every paper starts closed. The questions came with the Academy package as pilot content: have a subject expert review them before you open a paper. Candidates see a result only after it is approved, and whoever marked the written answers cannot approve the same paper. Do not mark or approve someone you know.</p>
      <h3 className={h3}>Papers</h3><Papers d={d} />
      <h3 className={h3}>Certification: eligibility requests</h3>
      {d.entries.length ? <ul className={box}>{d.entries.map((e) => <EntryRow key={e.id} e={e} paper={title(e.paper_id)} />)}</ul> : none("No one has asked to sit a certification test yet.")}
      <h3 className={h3}>Written answers to mark ({toMark.filter((s) => s.status === "submitted").length})</h3>
      {toMark.length ? <ul className={box}>{toMark.map((s) => <MarkRow key={s.id} s={s} d={d} />)}</ul> : none("Nothing to mark.")}
      <h3 className={h3}>Results to approve ({toApprove.length})</h3>
      {toApprove.length ? <ul className={box}>{toApprove.map((s) => <ApproveRow key={s.id} s={s} d={d} />)}</ul> : none("Nothing waiting for approval.")}
      <h3 className={h3}>Review requests ({openReviews.length})</h3>
      {openReviews.length ? <ul className={box}>{openReviews.map((r) => <ReviewRow key={r.id} r={r} d={d} />)}</ul> : none("No open review requests.")}
      <h3 className={h3}>Scholarship ranking: January intake</h3>
      <p className="mt-1 text-sm text-muted-foreground">Exam 60, need statement 25 (the average once two team members have marked it), commitment 15. Ties go to the higher exam score, then the earlier application. Record the award under January intake: set the offer and the school fee due (₦0 for a full scholarship, ₦25,000 for a partial one).</p>
      {scholars.length ? <ul className={box}>{scholars.map((r, i) => <ScholarRow key={r.id} row={r} rank={r.score.total === null ? null : i + 1} d={d} />)}</ul> : none("No scholarship applicants yet.")}
    </section>
  );
}
