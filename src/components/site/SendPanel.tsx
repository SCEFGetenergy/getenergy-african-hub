import { useEffect, useRef, useState } from "react";
import { Copy, Mail, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { emailLink, enquiryText, TEAM_EMAIL, WHATSAPP_LABEL, whatsappLink } from "@/lib/enquiry";
import { SAVE_TEXT, saveRequest, type SaveState } from "@/lib/requests";

/** Saves the request, then confirms it with the team's reference. If saving fails, the visitor sends the prepared message on WhatsApp or email. */
export function SendPanel({ kind, subject, reference, lines, onEdit, onSaved }: { kind: string; subject: string; /** Shown only if saving fails, so the visitor still has something to quote. */ reference: string; lines: string[]; onEdit: () => void; onSaved?: (reference: string) => void }) {
  const [copied, setCopied] = useState("Copy");
  const [state, setState] = useState<SaveState>("saving");
  const [saved, setSaved] = useState<string | null>(null);
  const [problem, setProblem] = useState("");
  const started = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(onSaved);
  done.current = onSaved;
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (saved) return;
    box.current?.scrollIntoView({ block: "center" });
    void saveRequest({ kind, subject, lines }).then((res) => {
      if ("reference" in res) { setSaved(res.reference); setState("saved"); done.current?.(res.reference); }
      else { setProblem(res.error); setState("failed"); }
    });
  }, [kind, subject, lines]);
  const shown = saved ?? reference;
  const text = enquiryText(subject, shown, lines);
  return (
    <div ref={box} className="rounded-2xl border border-brand-green/40 bg-card p-6 card-elevated" role="status">
      <h2 className="text-2xl font-bold">{SAVE_TEXT[state].title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {SAVE_TEXT[state].body} No payment is taken on this website.
      </p>
      {state === "failed" && problem ? <p className="mt-2 text-sm text-destructive">{problem}</p> : null}
      {state === "saving" ? null : <p className="mt-4 text-sm">Your reference: <strong className="font-mono" data-testid="request-reference">{shown}</strong></p>}
      <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 text-sm">{state === "saving" ? lines.join("\n") : text}</pre>
      {state === "saving" ? null : <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild className="min-h-11 bg-brand-green text-brand-green-foreground hover:bg-brand-green/90">
          <a href={whatsappLink(text)} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" /> Send on WhatsApp</a>
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <a href={emailLink(subject, text)}><Mail className="size-4" /> Send by email</a>
        </Button>
        <Button type="button" variant="outline" className="min-h-11" onClick={() => {
          navigator.clipboard?.writeText(text).then(() => setCopied("Copied"), () => setCopied("Select the text to copy"));
        }}><Copy className="size-4" /> {copied}</Button>
        <Button type="button" variant="ghost" className="min-h-11" onClick={onEdit}>{state === "saved" ? "Send another request" : "Edit details"}</Button>
      </div>}
      <p className="mt-4 text-xs text-muted-foreground">WhatsApp {WHATSAPP_LABEL} · {TEAM_EMAIL}</p>
    </div>
  );
}
