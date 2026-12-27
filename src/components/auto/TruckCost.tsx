import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TRUCK_EXAMPLE as X, truckCost, type TruckInput } from "@/lib/auto";
import { h2, Pills } from "./AutoShell";

type Gas = "CNG" | "LNG";
const million = (n: number) => `₦${(n / 1e6).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} million`;
export const Bars = ({ rows }: { rows: [string, number, string, string][] }) => {
  const top = Math.max(...rows.map((r) => r[1]), 1);
  return <>{rows.map(([label, n, shown, colour]) => <div key={label} className="mt-4"><p className="flex flex-wrap justify-between gap-x-3 text-sm font-medium"><span>{label}</span><span className="tabular-nums">{shown}</span></p><div className="mt-1 h-4 rounded bg-background"><div className={`h-full rounded ${colour}`} style={{ width: `${(n / top) * 100}%` }} /></div></div>)}</>;
};
export function NumberBox({ id, label, value, onChange }: { id: string; label: string; value: number; onChange: (n: number) => void }) {
  return <div className="flex flex-col justify-end"><Label htmlFor={id} className="leading-snug">{label}</Label><Input id={id} type="number" inputMode="decimal" min={0} value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))} className="mt-1.5 h-11" /></div>;
}
/** Yearly fuel cost, diesel against gas. The visitor can type their own prices. */
export function TruckCost({ only }: { only?: Gas }) {
  const [gas, setGas] = useState<Gas>(only ?? "CNG");
  const [v, setV] = useState<TruckInput>({ trucks: 1, km: X.km, diesel: X.diesel, litres: X.litres, price: X[gas].price, use: X[gas].use });
  const r = truckCost(v), unit = X[gas].unit;
  const box = (k: keyof TruckInput, label: string) => <NumberBox id={`tc-${k}`} label={label} value={v[k]} onChange={(n) => setV({ ...v, [k]: n })} />;
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div><h2 className={h2}>What could you save on fuel?</h2><p className="mt-2! mb-5! text-muted-foreground">These numbers are SHACMAN’s example. Change them to match your routes and prices.</p>
        {only ? null : <Pills label="Gas type" options={["CNG", "LNG"] as const} value={gas} onChange={(g) => { setGas(g); setV({ ...v, price: X[g].price, use: X[g].use }); }} />}
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">{box("trucks", "Trucks")}{box("km", "Km a year, each")}{box("diesel", "Diesel, ₦ a litre")}{box("price", `${gas}, ₦ per ${unit}`)}{box("litres", "Diesel litres per 100 km")}{box("use", `${gas} ${unit} per 100 km`)}</div></div>
      <div aria-live="polite" className="self-start rounded-2xl bg-brand-green-soft/60 p-6"><p id="tc-save" className="text-4xl font-bold text-primary tabular-nums">{million(Math.abs(r.saving))}</p><p className="mt-1!">{r.saving >= 0 ? `less on fuel each year. That is ${r.percent.toFixed(1)}% less than diesel.` : "more on fuel each year at these prices."}</p>
        <Bars rows={[["Diesel", r.diesel, `${million(r.diesel)} a year`, "bg-muted-foreground"], [gas, r.gas, `${million(r.gas)} a year`, "bg-brand-green"]]} />
        <p className="mt-5! text-sm text-muted-foreground">Fuel cost only. An estimate from the numbers on this page, not a promise. Load, road and driving change the result.</p></div>
    </div>
  );
}
