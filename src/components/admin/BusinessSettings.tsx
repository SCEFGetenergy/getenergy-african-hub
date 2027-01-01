import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Switch } from "@/components/ui/switch";
import { roleLabel } from "@/lib/staffAccess";

function useBusinesses() {
  return useQuery({
    queryKey: ["businesses"],
    queryFn: async () => {
      const { data, error } = await supabase.from("businesses").select("code, name, can_sell, selling_on, updated_at").order("sort");
      if (error) throw error;
      return data ?? [];
    },
  });
}

/** Full administrators only: the selling switch for each business. The database enforces every rule shown here. */
export function SellingSwitches() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useBusinesses();
  const set = useMutation({
    mutationFn: async (v: { code: string; on: boolean }) => {
      const { error } = await supabase.rpc("set_business_selling", { p_code: v.code, p_on: v.on });
      if (error) throw error;
    },
    onSuccess: (_d, v) => { toast.success(v.on ? "Selling switched on" : "Selling switched off"); void qc.invalidateQueries({ queryKey: ["businesses"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <section>
      <h2 className="text-xl font-bold">Selling by business</h2>
      <p className="mt-1 text-xs text-muted-foreground">Selling is off for every business until a full administrator switches it on, and that needs at least two administrators. GETS Trading takes enquiries only and can never be switched on. Products, prices and checkout are not built yet, so a switch has no effect on the public site today. Every change is logged.</p>
      <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-card text-sm">
        {isLoading ? <li className="p-3">Loading…</li> : null}
        {error ? <li className="p-3 text-destructive">{(error as Error).message}</li> : null}
        {data?.map((b) => (
          <li key={b.code} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3">
            <span className="min-w-0"><span className="font-semibold">{b.name}</span><span className="block text-xs text-muted-foreground">{!b.can_sell ? "Enquiries only" : b.selling_on ? "Selling is on" : "Selling is off"}</span></span>
            {b.can_sell ? <Switch aria-label={`Selling for ${b.name}`} checked={b.selling_on} disabled={set.isPending} onCheckedChange={(on) => set.mutate({ code: b.code, on })} /> : <span className="text-xs text-muted-foreground">Cannot be switched on</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Full administrators only: which businesses each staff member covers. */
export function BusinessCover() {
  const qc = useQueryClient();
  const businesses = useBusinesses();
  const team = useQuery({
    queryKey: ["team-members"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_team_members");
      if (error) throw error;
      return data ?? [];
    },
  });
  const cover = useQuery({
    queryKey: ["business-cover"],
    queryFn: async () => {
      const { data, error } = await supabase.from("staff_business_scope").select("user_id, business_code");
      if (error) throw error;
      return new Set((data ?? []).map((r) => `${r.user_id}:${r.business_code}`));
    },
  });
  const set = useMutation({
    mutationFn: async (v: { user_id: string; code: string; granted: boolean }) => {
      const { error } = await supabase.rpc("set_staff_business", { p_user_id: v.user_id, p_code: v.code, p_granted: v.granted });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Business cover updated"); void qc.invalidateQueries({ queryKey: ["business-cover"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const people = [...new Map((team.data ?? []).map((m) => [m.user_id, m.email])).entries()];
  const rolesOf = (id: string) => (team.data ?? []).filter((m) => m.user_id === id).map((m) => m.role);
  const cols = (businesses.data?.length ?? 0) + 1;
  return (
    <section>
      <h2 className="text-xl font-bold">Business cover</h2>
      <p className="mt-1 text-xs text-muted-foreground">Tick the businesses each staff member looks after. Full administrators cover every business. Cover is recorded now and will limit what staff see as the request and sales screens are added.</p>
      <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-surface text-xs text-muted-foreground">
            <tr><th className="p-3">Team member</th>{businesses.data?.map((b) => <th key={b.code} className="p-3">{b.name}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            {team.isLoading || cover.isLoading ? <tr><td className="p-3" colSpan={cols}>Loading…</td></tr> : null}
            {team.error || cover.error ? <tr><td className="p-3 text-destructive" colSpan={cols}>{((team.error ?? cover.error) as Error).message}</td></tr> : null}
            {!team.isLoading && !people.length ? <tr><td className="p-3 text-muted-foreground" colSpan={cols}>No team members yet.</td></tr> : null}
            {people.map(([id, email]) => {
              const roles = rolesOf(id);
              const full = roles.includes("admin");
              return (
                <tr key={id}>
                  <td className="p-3">{email}<div className="text-xs text-muted-foreground">{roles.map(roleLabel).join(", ")}</div></td>
                  {businesses.data?.map((b) => (
                    <td key={b.code} className="p-3">
                      {full ? <span className="text-xs text-muted-foreground">Always</span> : (
                        <input type="checkbox" className="h-5 w-5" aria-label={`${b.name} for ${email}`} checked={cover.data?.has(`${id}:${b.code}`) ?? false} disabled={set.isPending}
                          onChange={(e) => set.mutate({ user_id: id, code: b.code, granted: e.target.checked })} />
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
