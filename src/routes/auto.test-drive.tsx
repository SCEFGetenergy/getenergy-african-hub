import { createFileRoute, Link } from "@tanstack/react-router";
import { AutoShell, Faq, h1, h2, input, Pic, PriceText, wrap } from "@/components/auto/AutoShell";
import { AutoForm } from "@/components/auto/QuoteForm";
import { BAIC_RANGE, today, vehicleById } from "@/lib/auto";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auto/test-drive")({
  validateSearch: (s: Record<string, unknown>): { car?: string } => (BAIC_RANGE.some((v) => v.id === s["car"]) ? { car: String(s["car"]) } : {}),
  head: () => ({ meta: [{ title: "Book a BAIC test drive | GET AUTO" }, { name: "description", content: "Choose a BAIC or ARCFOX, pick a day and send your test drive request to GET AUTO." }], links: [{ rel: "canonical", href: "https://getenergy.ng/auto/test-drive" }] }),
  component: TestDrive,
});
function TestDrive() {
  const { car = "baic-x55" } = Route.useSearch(), go = Route.useNavigate(), v = vehicleById(car) ?? BAIC_RANGE[0]!;
  return (
    <AutoShell>
      <section className={cn(wrap, "grid gap-8 py-10 lg:grid-cols-2 lg:gap-12")}>
        <div><h1 className={h1}>Book a test drive</h1><p className="mt-3! text-lg text-muted-foreground">Sit in it. Drive it. Then decide.</p>
          <label className="mt-6 block text-sm font-medium">Car<select id="td-car" className={cn(input, "mt-1.5")} value={v.id} onChange={(e) => void go({ search: { car: e.target.value }, replace: true, resetScroll: false })}>{BAIC_RANGE.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <div className="mt-4"><Pic v={v} eager className="rounded-xl" /></div><h2 className={cn(h2, "mt-4!")}>{v.name}</h2><p className="text-muted-foreground">{v.line}</p><p className="mt-2!"><PriceText v={v} /></p><Link to="/auto/$id" params={{ id: v.id }} className="inline-flex min-h-11 items-center font-semibold text-primary underline">See full details</Link></div>
        <AutoForm key={v.id} kind="auto-test-drive" title={`Test drive the ${v.name}`} intro="We confirm the car, place and time before the day. Your booking is set only once we reply." about={`Test drive: ${v.name}`} submit="Request my test drive" fields={[
          { name: "way", label: "How would you like to see it?", options: ["At a partner showroom", "On a live video first", "Advise me"], required: true }, { name: "city", label: "Your city", required: true, auto: "address-level2" }, { name: "day", label: "Preferred day (optional)", type: "date", min: today() }, { name: "time", label: "Preferred time", options: ["Morning", "Afternoon", "Any time"] },
        ]} />
      </section>
      <Faq items={[["Can I drive every model?", "Not always. We tell you which cars are ready to drive near you."], ["What should I bring?", "A valid driving licence and an ID. We confirm the rest when we reply."], ["Do I have to buy?", "No. Ask your questions and take your time."]]} />
    </AutoShell>
  );
}
