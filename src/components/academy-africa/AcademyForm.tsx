import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { saveRequest } from "@/lib/requests";
import { ACADEMY_CONTACT, ACADEMY_GROUPS, FORM_SPECS, PARTNER_KINDS, interestLabel, requestTypeFor, subjectFor, type AcademyFormKind } from "@/lib/academy-africa";

type Result = { ok: true; reference: string } | { ok: false; text: string; mail: string } | null;

/** One Academy enquiry form. Saves through the validated request function and shows the team's reference. */
export function AcademyForm({ kind, compact = false, partnerKind = "teach", interest = "" }: { kind: AcademyFormKind; compact?: boolean; partnerKind?: string; interest?: string }) {
  const spec = FORM_SPECS[kind];
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [asKind, setAsKind] = useState(partnerKind);
  const [choice, setChoice] = useState(interest);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const v = (k: string) => String(d.get(k) ?? "").trim();
    if (v("website_url")) { form.reset(); setResult({ ok: true, reference: "" }); return; }
    const chosen = kind === "partner" ? asKind : kind;
    const as = PARTNER_KINDS.find((p) => p[0] === asKind);
    const lines = [
      `Form: ${FORM_SPECS[kind].title}`,
      kind === "partner" ? `Applying as: ${as ? `${as[2]} (${as[1].toLowerCase()})` : "Request corporate training"}` : "",
      `Full name: ${v("name")}`,
      `Email: ${v("email")}`,
      v("phone") && `Phone or WhatsApp: ${v("phone")}`,
      v("country") && `Country: ${v("country")}`,
      v("organisation") && `Organisation: ${v("organisation")}`,
      v("role") && `Role: ${v("role")}`,
      choice && `Programme: ${interestLabel(choice)}`,
      v("message") && `Message: ${v("message")}`,
      "Consent: agreed that GET Academy Africa may store these details and contact them about this request",
    ].filter(Boolean) as string[];
    setBusy(true);
    const res = await saveRequest({ kind: requestTypeFor(kind, asKind), subject: subjectFor(kind, asKind), lines: [...lines, `Enquiry kind: ${chosen}`] });
    setBusy(false);
    if ("reference" in res) { form.reset(); setChoice(""); setResult({ ok: true, reference: res.reference }); return; }
    const mail = `mailto:${ACADEMY_CONTACT.email}?subject=${encodeURIComponent(subjectFor(kind, asKind))}&body=${encodeURIComponent(lines.join("\n"))}`;
    setResult({ ok: false, text: res.error || "We could not save your details just now, so nothing has been sent yet. Send them by email instead.", mail });
  }

  if (result?.ok) {
    return (
      <div className="msg ok" role="status">
        <p style={{ margin: 0, fontWeight: 700 }}>Thank you. We have received your details.</p>
        {result.reference ? <p style={{ margin: "6px 0 0" }}>Your reference: <strong data-testid="request-reference">{result.reference}</strong>. Please quote it if you contact us.</p> : null}
        <p style={{ margin: "6px 0 0" }}>Nothing is charged. We will contact you about this request.</p>
        <button type="button" className="btn" style={{ marginTop: 12 }} onClick={() => setResult(null)}>Send another</button>
      </div>
    );
  }

  return (
    <form className="f" noValidate onSubmit={submit} aria-label={spec.title}>
      {spec.partner ? (
        <label>I am applying as
          <select name="kind" required value={asKind} onChange={(e) => setAsKind(e.target.value)}>
            {PARTNER_KINDS.map(([k, who, cta]) => <option key={k} value={k}>{cta} ({who.toLowerCase()})</option>)}
            <option value="corporate_training">Request corporate training</option>
          </select>
        </label>
      ) : null}
      <div className="two">
        <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={120} /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      </div>
      {compact ? null : (
        <div className="two">
          <label>Phone or WhatsApp <span className="opt">(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
          <label>Country<input name="country" autoComplete="country-name" defaultValue="Nigeria" maxLength={60} /></label>
        </div>
      )}
      {spec.org ? (
        <div className="two">
          <label>Organisation <span className="opt">(if any)</span><input name="organisation" autoComplete="organization" maxLength={160} /></label>
          <label>{spec.partner ? "Your role or area of expertise" : "Your role"}<input name="role" maxLength={120} /></label>
        </div>
      ) : null}
      {spec.interest ? (
        <label>Programme <span className="opt">(optional)</span>
          <select name="interest" value={choice} onChange={(e) => setChoice(e.target.value)}>
            <option value="">Any programme</option>
            {ACADEMY_GROUPS.map((g) => (
              <optgroup key={g.id} label={g.name}>
                <option value={g.id}>{g.name} (any)</option>
                {g.programmes.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
      ) : null}
      {spec.message ? <label>{spec.message}<textarea name="message" maxLength={2000} required={!!spec.msgRequired} /></label> : null}
      <div className="hp" aria-hidden="true"><label>Leave this empty<input name="website_url" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="check"><input type="checkbox" name="consent" required /><span>I agree that GET Academy Africa may store these details and contact me about this request. <Link to="/academy/privacy">Privacy notice</Link></span></label>
      <button className="btn pri" type="submit" disabled={busy}>{busy ? "Sending…" : spec.button}</button>
      {result && !result.ok ? (
        <p className="msg err" role="status">{result.text} <a href={result.mail}>Send by email</a></p>
      ) : null}
    </form>
  );
}
