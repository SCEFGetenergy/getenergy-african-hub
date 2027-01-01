/** Test helper: give a signed-in test account a session verified with an authenticator code, as team accounts need. */
import { createHmac } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

export function totp(secret: string, at = Date.now()): string {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const ch of secret.replace(/=+$/, "").toUpperCase()) bits += abc.indexOf(ch).toString(2).padStart(5, "0");
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 30_000)));
  const h = createHmac("sha1", key).update(counter).digest();
  const o = h[h.length - 1]! & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

export async function verifyWithAuthenticator(c: SupabaseClient): Promise<void> {
  const e = await c.auth.mfa.enroll({ factorType: "totp" });
  if (e.error) throw e.error;
  const v = await c.auth.mfa.challengeAndVerify({ factorId: e.data.id, code: totp(e.data.totp.secret) });
  if (v.error) throw v.error;
}
