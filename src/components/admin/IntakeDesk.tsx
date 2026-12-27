import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { INTAKE, STAGE_LABEL, type IntakeStage } from "@/lib/academy-intake";
import { feeLabel } from "@/lib/academy-courses";

const COLS = "id,reference,stage,group_assigned,tuition_due_ngn,offer_deadline,created_at,service_requests(contact_name,contact_email,contact_phone,details,is_test),academy_intake_receipts(id,kind,transfer_reference,created_at)";
type Row = {
  id: string; reference: string; stage: IntakeStage; group_assigned: string | null; tuition_due_ngn: number | null; offer_deadline: string | null; created_at: string;
  service_requests: { contact_name: string; contact_email: string; contact_phone: string | null; details: Record<string, unknown> | null; is_test: boolean } | null;
  academy_intake_receipts: { id: string; kind: string; transfer_reference: string; created_at: string }[];
};
type Draft = { stage: IntakeStage; group: string; due: string; deadline: string };
const STAGES = Object.keys(STAGE_LABEL) as IntakeStage[];
const NEEDS_GROUP: IntakeStage[] = ["offered", "accepted", "enrolled"];
const KIND: Record<string, string> = { application: "Application fee", exam: "Exam fee", tuition: "School fee" };
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const input = "min-h-11 rounded-md border border-input bg-background px-2 text-sm";

/** What stops a change being saved; mirrors the database rule that an offer needs a group. */
export function intakeProblem(d: Draft): string {
  if (NEEDS_GROUP.includes(d.stage) && !d.group) return "Choose the group before recording an offer.";
  if (d.due !== "" && !(Number.isInteger(Number(d.due)) && Number(d.due) >= 0 && Number(d.due) <= INTAKE.fees.tuition)) return `School fee due must be between ₦0 and ${feeLabel(INTAKE.fees.tuition)}.`;
  return "";
}

function Application({ row }: { row: Row }) {
  const qc = useQueryClient();
  const [d, setD] = useState<Draft>({ stage: row.stage, group: row.group_assigned ?? "", due: row.tuition_due_ngn === null ? "" : String(row.tuition_due_ngn), deadline: row.offer_deadline ?? "" });
  const save = useMutation({
    mutationFn: async () => {
      const problem = intakeProblem(d);
      if (problem) throw new Error(problem);
      const { error } = await supabase.from("academy_intake").update({ stage: d.stage, group_assigned: d.group || null, tuition_due_ngn: d.due === "" ? null : Number(d.due), offer_deadline: d.deadline || null }).eq("id", row.id);
      if (error) throw new Error("The change was not saved. Check the group and fee, then try again.");
    },
    onSuccess: () => { toast.success(`${row.reference} saved`); void qc.invalidateQueries({ queryKey: ["admin-intake"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const r = row.service_requests, details = r?.details ?? {};
  const changed = d.stage !== row.stage || d.group !== (row.group_assigned ?? "") || d.due !== (row.tuition_due_ngn === null ? "" : String(row.tuition_due_ngn)) || d.deadline !== (row.offer_deadline ?? "");
  return (
    <li className="grid gap-3 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="min-w-0 text-sm">
        <p><span className="font-mono text-xs">{row.reference}</span> · {when(row.created_at)}{r?.is_test ? " · TEST" : ""}</p>
        <p className="font-semibold">{r?.contact_name ?? "Unknown"}</p>
        <p className="break-words text-muted-foreground">{r?.contact_email}{r?.contact_phone ? ` · ${r.contact_phone}` : ""}</p>
        <p className="text-muted-foreground">Asked for: {String(details["group1"] ?? "—")} · {String(details["route"] ?? "—")}</p>
        {row.academy_intake_receipts.length ? (
          <ul className="mt-2 rounded-md bg-surface p-2 text-xs">
            {row.academy_intake_receipts.map((x) => <li key={x.id}><strong>{KIND[x.kind] ?? x.kind} reported:</strong> <span className="font-mono">{x.transfer_reference}</span> · {when(x.created_at)}</li>)}
          </ul>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        <label className="col-span-2 grid gap-1">Step<select className={input} value={d.stage} onChange={(e) => setD({ ...d, stage: e.target.value as IntakeStage })}>{STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}</select></label>
        <label className="grid gap-1">Group<select className={input} value={d.group} onChange={(e) => setD({ ...d, group: e.target.value })}><option value="">Not set</option>{INTAKE.groups.map((g) => <option key={g.key} value={g.key}>{g.key} · {g.days} {g.time}</option>)}</select></label>
        <label className="grid gap-1">School fee due (₦)<input className={input} inputMode="numeric" value={d.due} onChange={(e) => setD({ ...d, due: e.target.value.replace(/\D/g, "") })} placeholder="50000" /></label>
        <label className="col-span-2 grid gap-1">Accept offer by<input type="date" className={input} value={d.deadline} onChange={(e) => setD({ ...d, deadline: e.target.value })} /></label>
        <Button className="col-span-2 min-h-11 self-end" disabled={!changed || save.isPending} onClick={() => save.mutate()}>{save.isPending ? "Saving…" : "Save"}</Button>
      </div>
    </li>
  );
}

/** Team view of January intake applications: confirm fees, invite to the exam, record offers and outcomes. */
export function IntakeDesk() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-intake"],
    queryFn: async () => {
      const { data, error } = await supabase.from("academy_intake").select(COLS).order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data as unknown as Row[];
    },
  });
  const waiting = (data ?? []).filter((r) => (r.stage === "applied" && r.academy_intake_receipts.some((x) => x.kind === "application")) || (r.stage === "exam_invited" && r.academy_intake_receipts.some((x) => x.kind === "exam")) || (r.stage === "accepted" && r.academy_intake_receipts.some((x) => x.kind === "tuition"))).length;
  return (
    <section>
      <h2 className="text-2xl font-bold">January 2027 intake</h2>
      <p className="mt-2 text-sm text-muted-foreground">Applicants see the step you set here in the GET Academy portal. Check each reported transfer against the bank statement before confirming a fee. Letters are not sent automatically yet, so email the applicant after each change.</p>
      {waiting ? <p className="mt-2 text-sm font-semibold">{waiting} reported payment{waiting === 1 ? "" : "s"} waiting to be checked.</p> : null}
      {error ? <p role="alert" className="mt-3 text-sm text-destructive">We could not load the applications.</p> : null}
      {isLoading ? <p className="mt-3 text-sm">Loading…</p> : !data?.length ? <p className="mt-3 text-sm text-muted-foreground">No intake applications yet.</p> : (
        <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-card px-4">{data.map((r) => <Application key={r.id} row={r} />)}</ul>
      )}
    </section>
  );
}
