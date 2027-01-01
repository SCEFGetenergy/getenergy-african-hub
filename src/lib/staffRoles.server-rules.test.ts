/**
 * Integration test against the real backend for the stage 1A rules: team access needs an
 * authenticator code, the support role sees requests, selling starts off and GETS Trading
 * can never sell. Temporary accounts are always removed.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { verifyWithAuthenticator } from "@/test/staffSession";

const URL = process.env["SUPABASE_URL"];
const PUB = process.env["SUPABASE_PUBLISHABLE_KEY"];
const SERVICE = process.env["SUPABASE_SERVICE_ROLE_KEY"];
const enabled = !!(URL && PUB && SERVICE);

function client(key: string) {
  return createClient(URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

describe.skipIf(!enabled)("stage 1A team rules", () => {
  let service: SupabaseClient;
  let support: SupabaseClient;
  let supportId = "";
  const email = `support-test-${Date.now()}@getenergytest.dev`;
  const password = `T${crypto.randomUUID()}!a1`;
  const canRead = async () => ((await support.from("service_requests").select("id").limit(1)).data ?? []).length > 0;

  beforeAll(async () => {
    service = client(SERVICE!);
    const { data, error } = await service.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) throw error;
    supportId = data.user.id;
    const r = await service.from("user_roles").insert({ user_id: supportId, role: "support" });
    if (r.error) throw r.error;
    support = client(PUB!);
    const s = await support.auth.signInWithPassword({ email, password });
    if (s.error) throw s.error;
  }, 30_000);

  afterAll(async () => {
    if (supportId) await service.auth.admin.deleteUser(supportId);
  });

  it("treats a team member without an authenticator code as a customer", async () => {
    expect(await canRead()).toBe(false);
    const p = await support.rpc("has_permission", { _user_id: supportId, _permission: "view_requests" });
    expect(p.data).toBe(false);
  });

  it("lets the support role see requests once the authenticator code is entered", async () => {
    await verifyWithAuthenticator(support);
    expect(await canRead()).toBe(true);
  });

  it("does not give the support role content, availability or team settings", async () => {
    for (const permission of ["edit_content", "manage_availability", "manage_team"]) {
      const p = await support.rpc("has_permission", { _user_id: supportId, _permission: permission });
      expect(p.data).toBe(false);
    }
  });

  it("starts with selling off for all seven businesses", async () => {
    const { data, error } = await client(PUB!).from("businesses").select("code, selling_on");
    expect(error).toBeNull();
    expect(data).toHaveLength(7);
    expect((data ?? []).filter((b) => b.selling_on)).toHaveLength(0);
  });

  it("never lets GETS Trading be switched on, even by the system", async () => {
    const a = await service.from("businesses").update({ selling_on: true }).eq("code", "trading").select("code");
    const b = await service.from("businesses").update({ can_sell: true }).eq("code", "trading").select("code");
    expect(a.error).not.toBeNull();
    expect(b.error).not.toBeNull();
  });

  it("does not let staff switch selling on, change business cover or remove a role", async () => {
    const s = await support.rpc("set_business_selling", { p_code: "fuel", p_on: true });
    const c = await support.rpc("set_staff_business", { p_user_id: supportId, p_code: "fuel", p_granted: true });
    const r = await support.rpc("remove_staff_role", { p_user_id: supportId, p_role: "support" });
    const w = await support.from("businesses").update({ selling_on: true }).eq("code", "fuel").select("code");
    expect(s.error).not.toBeNull();
    expect(c.error).not.toBeNull();
    expect(r.error).not.toBeNull();
    expect(w.error !== null || (w.data ?? []).length === 0).toBe(true);
    const still = await service.from("user_roles").select("id").eq("user_id", supportId);
    expect(still.data).toHaveLength(1);
  });

  it("covers a business only when it is given to the staff member", async () => {
    const before = await support.rpc("staff_covers_business", { _user_id: supportId, _code: "fuel" });
    expect(before.data).toBe(false);
    const g = await service.from("staff_business_scope").insert({ user_id: supportId, business_code: "fuel" });
    expect(g.error).toBeNull();
    const fuel = await support.rpc("staff_covers_business", { _user_id: supportId, _code: "fuel" });
    const auto = await support.rpc("staff_covers_business", { _user_id: supportId, _code: "auto" });
    expect(fuel.data).toBe(true);
    expect(auto.data).toBe(false);
    await service.from("staff_business_scope").delete().eq("user_id", supportId);
  });
});
