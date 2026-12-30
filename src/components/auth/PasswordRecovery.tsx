import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/site/ui-bits";

type Message = { ok: boolean; text: string };

// Keep the original key so recovery events already received by __root remain valid.
const RECOVERY_KEY = "academy-password-recovery";

export function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    setBusy(true);
    setMessage(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setMessage(
        error
          ? { ok: false, text: authErrorMessage(error, "reset") }
          : { ok: true, text: `If an account exists for ${email}, a reset link is on its way.` },
      );
    } catch {
      setMessage({ ok: false, text: "We couldn't send the reset link right now. Please try again shortly." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-6">
        <h1 className="text-2xl font-bold">Reset your password</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Enter the email address for your GET Energy account. We will send a link to choose a new password.
        </p>
        <form onSubmit={submit} method="post" className="mt-5 space-y-4">
          <div>
            <Label htmlFor="forgot-email">Email</Label>
            <Input id="forgot-email" name="email" type="email" required autoComplete="email" className="mt-1" />
          </div>
          {message ? (
            <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-sm text-brand-green" : "text-sm text-destructive"}>
              {message.text}
            </p>
          ) : null}
          <Button type="submit" className="min-h-11 w-full" disabled={busy}>
            {busy ? "Sending…" : "Send reset link"}
          </Button>
        </form>
        <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
          <Link to="/login" className="flex min-h-11 items-center font-medium text-primary underline">Back to log in</Link>
          <Link to="/register" className="flex min-h-11 items-center font-medium text-primary underline">Create an account</Link>
        </div>
      </div>
    </Section>
  );
}

export function ResetPasswordPage() {
  const [message, setMessage] = useState<Message | null>(null);
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState<boolean | null>(null);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.get("type") === "recovery" || window.sessionStorage.getItem(RECOVERY_KEY) === "1") {
      setRecovery(true);
      return;
    }
    // The root auth listener records PASSWORD_RECOVERY when Supabase consumes the link.
    const timer = window.setTimeout(() => setRecovery(false), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password.length < 8) {
      setMessage({ ok: false, text: "Use at least 8 characters." });
      return;
    }
    if (password !== String(form.get("confirm") ?? "")) {
      setMessage({ ok: false, text: "Passwords do not match." });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setMessage({ ok: false, text: authErrorMessage(error, "reset") });
      } else {
        window.sessionStorage.removeItem(RECOVERY_KEY);
        window.history.replaceState(null, "", window.location.pathname);
        setMessage({ ok: true, text: "Password updated. You can now continue to your account." });
      }
    } catch {
      setMessage({ ok: false, text: "We couldn't update your password right now. Please try again shortly." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-6">
        <h1 className="text-2xl font-bold">Set a new password</h1>
        {message?.ok ? (
          <>
            <p role="status" className="mt-3 text-sm text-brand-green">{message.text}</p>
            <Button asChild className="mt-4 min-h-11">
              <Link to="/account">Continue to my account</Link>
            </Button>
          </>
        ) : recovery === null ? (
          <p className="mt-3 text-sm text-muted-foreground">Checking your reset link…</p>
        ) : recovery === false ? (
          <>
            <p role="alert" className="mt-3 text-sm text-destructive">
              This reset link is invalid or has expired. Request a new one to continue.
            </p>
            <Button asChild className="mt-4 min-h-11">
              <Link to="/forgot-password">Request a new reset link</Link>
            </Button>
          </>
        ) : (
          <form onSubmit={submit} method="post" className="mt-5 space-y-4">
            <div>
              <Label htmlFor="reset-password">New password</Label>
              <Input id="reset-password" name="password" type="password" required minLength={8} className="mt-1" autoComplete="new-password" />
            </div>
            <div>
              <Label htmlFor="reset-confirm">Confirm new password</Label>
              <Input id="reset-confirm" name="confirm" type="password" required className="mt-1" autoComplete="new-password" />
            </div>
            {message ? <p role="alert" className="text-sm text-destructive">{message.text}</p> : null}
            <Button type="submit" className="min-h-11 w-full" disabled={busy}>
              {busy ? "Updating…" : "Update password"}
            </Button>
          </form>
        )}
        {!message?.ok ? (
          <p className="mt-4 text-sm">
            <Link to="/login" className="inline-flex min-h-11 items-center font-medium text-primary underline">Back to log in</Link>
          </p>
        ) : null}
      </div>
    </Section>
  );
}
