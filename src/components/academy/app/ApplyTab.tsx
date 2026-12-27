import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { readReference } from "@/lib/requests";
import { feeLabel } from "@/lib/academy-courses";
import { INTAKE, INTAKE_MARK, INTAKE_SERVICE_NAME, NEXT_STEP, REQUIRED_CONSENTS, ROUTES, TRACK, groupLabel, paymentReady, receiptKind, stepProblem, trackIndex, type WizardValues } from "@/lib/academy-intake";
import { acceptOffer, fetchStatus, loadDraft, loadSavedApp, reportPayment, storeDraft, storeSavedApp, type IntakeStatus, type SavedApp } from "@/lib/academy-portal";
import { cn } from "@/lib/utils";
import { Card, Label, field, primary, secondary, small } from "./ui";

const STATUS_NOW = ["NYSC corps member", "Fresh graduate", "Job seeker", "Business owner", "Employed", "Other"];
const START: WizardValues = { name: "", email: "", phone: "", status: STATUS_NOW[0] ?? "", qualification: "", city: "", group1: "A", group2: "", route: "direct", support: "", laptop: "Yes" };
const groupOf = (key: string | null | undefined) => INTAKE.groups.find((g) => g.key === key);
const groupText = (key: string | null | undefined) => { const g = groupOf(key); return g ? `Group ${g.key} · ${g.days} · ${g.time}` : "None"; };
const POLICIES = "/training-certification/policies" as const;

/** Keeps the applicant's Application ID on this device and reloads its status. */
export function useMyApplication() {
  const [saved, setSaved] = useState<SavedApp | null>(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<IntakeStatus | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async (a: SavedApp | null) => {
    setError("");
    if (!a) { setStatus(null); return; }
    try { setStatus(await fetchStatus(a)); } catch (e) { setStatus(null); setError(e instanceof Error ? e.message : "Something went wrong."); }
  }, []);
  // Saved details live in the browser, so they are read after the page has loaded.
  useEffect(() => { const a = loadSavedApp(); setSaved(a); setReady(true); void load(a); }, [load]);
  const remember = useCallback((a: SavedApp | null) => { storeSavedApp(a); const now = loadSavedApp(); setSaved(now); void load(now); }, [load]);
  const refresh = useCallback(() => load(saved), [load, saved]);
  return { saved, ready, status, error, remember, refresh };
}
export type MyApplication = ReturnType<typeof useMyApplication>;

function Tracker({ status }: { status: IntakeStatus }) {
  const at = trackIndex(status.stage);
  if (at < 0) return null;
  return (
    <ol className="mt-4 grid gap-2.5" aria-label="Application progress">
      {TRACK.map((label, i) => {
        const done = i < at || status.stage === "enrolled";
        const now = i === at && status.stage !== "enrolled";
        return (
          <li key={label} aria-current={now ? "step" : undefined} className={cn("flex items-center gap-3 text-base", done || now ? "font-semibold text-foreground" : "text-muted-foreground")}>
            <span aria-hidden="true" className={cn("size-5 shrink-0 rounded-full border-2", done ? "border-brand-green bg-brand-green" : now ? "border-primary bg-card ring-3 ring-primary/20" : "border-border bg-card")} />
            {label}{done ? <span className="sr-only"> (done)</span> : null}
          </li>
        );
      })}
    </ol>
  );
}

function PaymentReport({ app, status, onSent }: { app: SavedApp; status: IntakeStatus; onSent: () => void }) {
  const kind = receiptKind(status.stage);
  const [value, setValue] = useState(""), [busy, setBusy] = useState(false), [note, setNote] = useState("");
  if (!kind) return null;
  const already = status.reported.includes(kind);
  const send = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setNote("");
    try { await reportPayment(app, value); setValue(""); setNote("Thank you. We have your transfer reference and will confirm your payment by email."); onSent(); }
    catch (x) { setNote(x instanceof Error ? x.message : "Something went wrong."); }
    setBusy(false);
  };
  return (
    <form onSubmit={send} className="mt-5 grid gap-3">
      <h3 className="text-lg font-bold">I have paid</h3>
      {already ? <p className={small}>We already have a transfer reference from you for this fee. Send another only if you paid again or made a mistake.</p> : null}
      <input aria-label="Bank transfer reference" placeholder="Bank transfer reference" required minLength={3} maxLength={80} value={value} onChange={(e) => setValue(e.target.value)} className={field} />
      <button disabled={busy} className={secondary}>{busy ? "Sending…" : "Send payment details"}</button>
      <p role="status" className={small}>{note}</p>
    </form>
  );
}

function ApplicationCard({ my, fresh }: { my: MyApplication; fresh: boolean }) {
  const { saved, status, error, remember, refresh } = my;
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState("");
  if (!saved) return null;
  const pay = INTAKE.payment;
  const accept = async () => {
    setBusy(true); setProblem("");
    try { await acceptOffer(saved); await refresh(); } catch (x) { setProblem(x instanceof Error ? x.message : "Something went wrong."); }
    setBusy(false);
  };
  const forget = () => { if (window.confirm("Remove this application from this device? It stays on our records.")) remember(null); };
  return (
    <Card>
      {fresh ? <p role="status" className="mb-4 flex items-start gap-2 text-lg font-bold text-primary"><span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-brand-green" />Application received. The Academy team will email your payment instructions.</p> : null}
      <p className={small}>Your Application ID</p>
      <p className="font-mono text-2xl font-bold tracking-wide text-primary" data-testid="application-id">{saved.ref}</p>
      {error ? <><p role="alert" className="mt-3 text-base">{error}</p><button type="button" onClick={() => void refresh()} className={cn(secondary, "mt-3")}>Try again</button></> : null}
      {!status && !error ? <p className={cn(small, "mt-3")}>Checking your application…</p> : null}
      {status ? (
        <>
          <p className="mt-3 text-base leading-relaxed">{NEXT_STEP[status.stage]}</p>
          {status.group ? <p className={cn(small, "mt-2")}>{status.group_confirmed ? "Your group: " : "First-choice group: "}{groupText(status.group)}{status.stage === "offered" && status.deadline ? ` · accept by ${new Date(`${status.deadline}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}` : ""}</p> : null}
          {status.tuition_due !== null && ["offered", "accepted"].includes(status.stage) ? <p className={cn(small, "mt-1")}>School fee due: {feeLabel(status.tuition_due)}</p> : null}
          {receiptKind(status.stage) && paymentReady() ? <p className="mt-3 rounded-xl bg-surface p-3 text-sm">Pay to <strong>{pay.accountName}</strong>, {pay.bank}, <strong className="font-mono">{pay.accountNumber}</strong>. Reference: {saved.ref}.</p> : null}
          <Tracker status={status} />
          {status.stage === "offered" ? <><button type="button" disabled={busy} onClick={() => void accept()} className={cn(primary, "mt-5 w-full")}>{busy ? "Saving…" : "Accept my place"}</button><p role="alert" className={small}>{problem}</p></> : null}
          <PaymentReport app={saved} status={status} onSent={() => void refresh()} />
        </>
      ) : null}
      <p className={cn(small, "mt-5")}>Pay only into a GET Energy Trading Services account, never a personal account. <button type="button" onClick={forget} className="font-semibold text-primary underline">Not you?</button></p>
    </Card>
  );
}

function FindApplication({ my }: { my: MyApplication }) {
  const [ref, setRef] = useState(""), [email, setEmail] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  const find = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setNote("Checking…");
    const a = { ref: ref.trim().toUpperCase(), email: email.trim().toLowerCase() };
    try { await fetchStatus(a); my.remember(a); setRef(""); setEmail(""); setNote(""); }
    catch (x) { setNote(x instanceof Error ? x.message : "Something went wrong."); }
    setBusy(false);
  };
  return (
    <details className={cn("rounded-2xl border border-border bg-card p-5 card-elevated")}>
      <summary className="cursor-pointer text-lg font-semibold">I already have an Application ID</summary>
      <form onSubmit={find} className="mt-4 grid gap-3">
        <input aria-label="Application ID" placeholder="GE-2612-01234" required autoCapitalize="characters" value={ref} onChange={(e) => setRef(e.target.value)} className={field} />
        <input aria-label="Email you applied with" type="email" placeholder="Email you applied with" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        <button disabled={busy} className={secondary}>Find my application</button>
        <p role="status" className={small}>{note}</p>
      </form>
    </details>
  );
}

function Wizard({ onDone }: { onDone: (a: SavedApp) => void }) {
  const [v, setV] = useState<WizardValues>(START);
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  // The draft is kept on this device only; consents are never kept.
  useEffect(() => { setV((now) => ({ ...now, ...loadDraft() })); }, []);
  const set = (name: string, value: string) => setV((now) => { const next = { ...now, [name]: value }; storeDraft(next); return next; });
  const tick = (name: string, on: boolean) => setTicked((now) => { const next = new Set(now); if (on) next.add(name); else next.delete(name); return next; });
  const route = ROUTES.find((r) => r.key === v["route"]) ?? ROUTES[0];
  const text = (name: string, label: string, props: Record<string, string | number | boolean> = {}) => (
    <Label text={label}><input name={name} value={v[name] ?? ""} onChange={(e) => set(name, e.target.value)} className={field} {...props} /></Label>
  );

  const next = async () => {
    const problem = stepProblem(step, v, ticked);
    setErr(problem);
    if (problem) return;
    if (step < 3) return setStep((step + 1) as 2 | 3);
    setBusy(true);
    const email = (v["email"] ?? "").trim().toLowerCase();
    const g1 = groupOf(v["group1"]), g2 = groupOf(v["group2"]);
    const details: Record<string, string> = {
      name: (v["name"] ?? "").trim(), email, phone: (v["phone"] ?? "").trim(), status: v["status"] ?? "", qualification: (v["qualification"] ?? "").trim(), city: (v["city"] ?? "").trim(),
      group1: g1 ? groupLabel(g1) : "", group2: g2 ? groupLabel(g2) : "No second choice", route: route.label, support: (v["support"] ?? "").trim(), laptop: v["laptop"] ?? "",
      declTrue: "Yes", declFee: "Yes", declConduct: "Yes", consent: "Yes", publicity: ticked.has("publicity") ? "Yes" : "No", source: "GET Academy portal",
    };
    const lines = [["Full name", details["name"]], ["Email", email], ["Phone (WhatsApp)", details["phone"]], ["Current status", details["status"]], ["Highest qualification and course", details["qualification"]], ["Home area in Lagos", details["city"]],
      ["First-choice group", details["group1"]], ["Second-choice group", details["group2"]], ["Payment route", details["route"]], ["Why support is needed", details["support"]], ["Laptop for class?", details["laptop"]], ["Publicity photos allowed", details["publicity"]]]
      .filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
    const { data, error } = await supabase.rpc("submit_service_request", {
      p_request_type: "academy-application", p_service_name: INTAKE_SERVICE_NAME, p_contact_name: (details["name"] ?? "").slice(0, 200), p_contact_email: email, p_contact_phone: details["phone"] ?? "",
      ...(details["city"] ? { p_location: details["city"] } : {}), p_details: { lines, ...details, ...INTAKE_MARK },
    });
    setBusy(false);
    if (error) return setErr(`We couldn't save your application. Check your connection and try again, or email ${INTAKE.enquiries}.`);
    const res = readReference(data);
    if ("error" in res) return setErr(res.error);
    storeDraft(null);
    onDone({ ref: res.reference, email });
  };

  return (
    <form className={cn("rounded-2xl border border-border bg-card p-5 card-elevated")} noValidate onSubmit={(e) => { e.preventDefault(); void next(); }}>
      <ol className="flex gap-2.5" aria-label={`Step ${step} of 3`}>
        {[1, 2, 3].map((n) => <li key={n} aria-current={n === step ? "step" : undefined} className={cn("grid size-9 place-items-center rounded-full text-sm font-bold", n <= step ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>{n}</li>)}
      </ol>

      {step === 1 ? (
        <fieldset className="mt-4 grid gap-4">
          <legend className="text-2xl! font-bold!">About you</legend>
          {text("name", "Full name (as on your ID)", { required: true, autoComplete: "name", maxLength: 100 })}
          {text("email", "Email", { type: "email", required: true, autoComplete: "email", inputMode: "email", maxLength: 200 })}
          {text("phone", "Phone (WhatsApp)", { required: true, inputMode: "tel", autoComplete: "tel", maxLength: 30 })}
          <Label text="Current status"><select value={v["status"]} onChange={(e) => set("status", e.target.value)} className={field}>{STATUS_NOW.map((s) => <option key={s}>{s}</option>)}</select></Label>
          {text("qualification", "Highest qualification and course", { maxLength: 160 })}
          {text("city", "Home area in Lagos", { maxLength: 80 })}
        </fieldset>
      ) : null}

      {step === 2 ? (
        <fieldset className="mt-4 grid gap-4">
          <legend className="text-2xl! font-bold!">Your group and payment route</legend>
          <p className={small}>Tue &amp; Thu groups start 5 January; Fri &amp; Sat groups start 8 January. Two classes a week for four weeks.</p>
          <div role="radiogroup" aria-label="First-choice group" className="grid grid-cols-2 gap-2.5">
            {INTAKE.groups.map((g) => (
              <label key={g.key} className={cn("mb-0! flex! min-h-16 cursor-pointer flex-col justify-center rounded-xl border-2 px-3 py-2", v["group1"] === g.key ? "border-brand-green bg-brand-green-soft" : "border-border bg-background")}>
                <input type="radio" name="group1" value={g.key} checked={v["group1"] === g.key} onChange={() => set("group1", g.key)} className="sr-only!" />
                <strong>Group {g.key}</strong><span className="text-sm text-muted-foreground">{g.days} · {g.time}</span>
              </label>
            ))}
          </div>
          <Label text="Second choice"><select value={v["group2"]} onChange={(e) => set("group2", e.target.value)} className={field}><option value="">No second choice</option>{INTAKE.groups.map((g) => <option key={g.key} value={g.key}>Group {g.key} · {g.days} · {g.time}</option>)}</select></Label>
          <div role="radiogroup" aria-label="Payment route" className="grid gap-2.5">
            {ROUTES.map((r) => (
              <label key={r.key} className={cn("mb-0! flex! min-h-16 cursor-pointer items-center gap-3 rounded-xl border-2 px-3.5 py-2.5", v["route"] === r.key ? "border-brand-green bg-brand-green-soft" : "border-border bg-background")}>
                <input type="radio" name="route" value={r.key} checked={v["route"] === r.key} onChange={() => set("route", r.key)} className="size-5! min-h-0! shrink-0 p-0! accent-(--brand-green)" />
                <span><strong className="block">{r.label}</strong><span className="text-sm text-muted-foreground">{r.note}</span></span>
              </label>
            ))}
          </div>
          {v["route"] !== "direct" ? <Label text="Why do you need support, and what can you pay yourself?"><textarea rows={4} maxLength={800} value={v["support"]} onChange={(e) => set("support", e.target.value)} className={cn(field, "py-3")} /></Label> : null}
          <Label text="Laptop for class?"><select value={v["laptop"]} onChange={(e) => set("laptop", e.target.value)} className={field}>{["Yes", "No", "Sometimes"].map((s) => <option key={s}>{s}</option>)}</select></Label>
        </fieldset>
      ) : null}

      {step === 3 ? (
        <fieldset className="mt-4 grid gap-4">
          <legend className="text-2xl! font-bold!">Check and agree</legend>
          <dl className="grid gap-2.5 rounded-xl bg-surface p-4 text-base">
            {[["Name", v["name"]], ["Email", v["email"]], ["Phone", v["phone"]], ["Group", groupText(v["group1"])], ["Second choice", groupText(v["group2"])], ["Payment route", route.label], ["Pay now", `${feeLabel(INTAKE.fees.application)} application form`]].map(([k, val]) => (
              <div key={k} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="break-words text-right font-bold">{val || "—"}</dd></div>
            ))}
          </dl>
          {([
            ["declTrue", <>The information I have given is true and complete.</>],
            ["declFee", <>I understand the {feeLabel(INTAKE.fees.application)} application fee is non-refundable (<Link to={POLICIES} hash="fees" className="text-brand-green underline">policy</Link>).</>],
            ["declConduct", <>I agree to the <Link to={POLICIES} hash="conduct" className="text-brand-green underline">Learner Code of Conduct</Link>.</>],
            ["consent", <>I consent to my data being used as set out in the <Link to={POLICIES} hash="privacy" className="text-brand-green underline">Privacy Notice</Link>.</>],
            ["publicity", <>Optional: photos of me from class may be used in publicity.</>],
          ] as const).map(([name, label]) => (
            <label key={name} className="mb-0! flex! items-start gap-3 text-base! leading-snug font-normal!">
              <input type="checkbox" name={name} checked={ticked.has(name)} onChange={(e) => tick(name, e.target.checked)} required={(REQUIRED_CONSENTS as readonly string[]).includes(name)} className="mt-0.5 size-6! min-h-0! shrink-0 p-0! accent-(--brand-green)" />
              <span>{label}</span>
            </label>
          ))}
          <p className={small}>No payment is taken on this website. Nothing is paid by submitting this form.</p>
        </fieldset>
      ) : null}

      <p role="alert" className="mt-3 min-h-5 text-sm font-semibold text-destructive">{err}</p>
      <div className="mt-2 grid grid-cols-2 gap-3">
        {step > 1 ? <button type="button" onClick={() => { setErr(""); setStep((step - 1) as 1 | 2); }} className={secondary}>Back</button> : <span />}
        <button type="submit" disabled={busy} className={primary}>{busy ? "Sending…" : step === 3 ? "Submit application" : "Next"}</button>
      </div>
    </form>
  );
}

export function ApplyTab({ my }: { my: MyApplication }) {
  const [fresh, setFresh] = useState(false);
  if (!my.ready) return <Card><p className={small}>Loading…</p></Card>;
  return (
    <div className="grid gap-4">
      {my.saved ? <ApplicationCard my={my} fresh={fresh} /> : <Wizard onDone={(a) => { setFresh(true); my.remember(a); window.scrollTo({ top: 0 }); }} />}
      {my.saved ? null : <FindApplication my={my} />}
    </div>
  );
}
