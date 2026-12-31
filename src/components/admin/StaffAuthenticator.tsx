import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/site/ui-bits";

type Setup = { factorId: string; qr: string | null; secret: string | null };

/** Team members must confirm a code from an authenticator app before the team screen opens. */
export function StaffAuthenticator({ mode, onDone }: { mode: "enroll" | "challenge"; onDone: () => void }) {
  const [code, setCode] = useState("");
  const setup = useQuery({
    queryKey: ["staff-authenticator", mode],
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    queryFn: async (): Promise<Setup> => {
      const { data: list, error: listError } = await supabase.auth.mfa.listFactors();
      if (listError) throw listError;
      if (mode === "challenge") {
        const factor = list.totp[0];
        if (!factor) throw new Error("No authenticator is set up on this account.");
        return { factorId: factor.id, qr: null, secret: null };
      }
      // A setup that was started but never confirmed is replaced by a fresh one.
      for (const f of list.all) if (f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `GET Energy team ${Date.now()}` });
      if (error) throw error;
      return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
    },
  });
  const verify = useMutation({
    mutationFn: async () => {
      if (!setup.data) throw new Error("Authenticator setup is not ready yet.");
      const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: setup.data.factorId, code: code.trim() });
      if (error) throw new Error("That code was not accepted. Check the app and try the newest code.");
    },
    onSuccess: onDone,
  });
  const enroll = mode === "enroll";
  return (
    <Section>
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-bold">{enroll ? "Set up your authenticator" : "Enter your authenticator code"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {enroll
            ? "Team accounts need an authenticator app such as Google Authenticator or Microsoft Authenticator. Scan the code below with the app, then type the 6-digit code it shows."
            : "Open your authenticator app and type the 6-digit code for GET Energy."}
        </p>
        {setup.isLoading ? <p className="mt-4 text-sm">Preparing…</p> : null}
        {setup.error ? <p role="alert" className="mt-4 text-sm text-destructive">{(setup.error as Error).message}</p> : null}
        {setup.data?.qr ? (
          <div className="mt-4 rounded-xl border border-border bg-white p-4">
            <img src={setup.data.qr} alt="Authenticator setup code" width={192} height={192} className="mx-auto h-48 w-48" />
            <p className="mt-3 text-xs text-muted-foreground">Cannot scan? Type this key into the app instead:</p>
            <code data-testid="authenticator-secret" className="mt-1 block break-all text-xs">{setup.data.secret}</code>
          </div>
        ) : null}
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); verify.mutate(); }}>
          <label htmlFor="staff-code" className="block text-sm font-semibold">6-digit code</label>
          <Input id="staff-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className="h-11 max-w-40 text-lg tracking-widest" />
          {verify.error ? <p role="alert" className="text-sm text-destructive">{(verify.error as Error).message}</p> : null}
          <Button type="submit" className="min-h-11" disabled={verify.isPending || !setup.data || code.length !== 6}>{verify.isPending ? "Checking…" : enroll ? "Confirm and continue" : "Continue"}</Button>
        </form>
      </div>
    </Section>
  );
}
