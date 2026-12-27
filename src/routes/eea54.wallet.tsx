import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { PageHero, Section } from "@/components/site/ui-bits";
import { Crumbs, MarketplaceFooter, quoteButton } from "@/components/eea54/Marketplace";
import { eeaQuoteHref } from "@/lib/eea54";

const TITLE = "GFA Wallet (coming soon) | Payment reports | EEA54 | GET Energy";
const DESCRIPTION = "GFA Wallet will show what you paid, what the bank holds and what has been paid out on EEA54.Africa. It is not open yet and will hold no money.";
const URL = "https://getenergy.ng/eea54/wallet";

export const Route = createFileRoute("/eea54/wallet")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: URL },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: WalletPage,
});

const STEPS: [string, string][] = [
  ["The buyer pays", "The money goes to the bank."],
  ["The wallet records it", "You see it in your report."],
  ["Delivery is confirmed", "The wallet tells the bank who to pay."],
  ["The bank pays", "Your report changes when the bank confirms."],
];

type Side = "buyer" | "seller";
type Total = { name: string; detail: string; amount: string | null };
type SampleRow = { date: string; payment: string; order: string; amount: string; state: string };

const SAMPLE_BADGE = "inline-flex w-fit rounded-full border border-border bg-background px-2 py-0.5 text-xs font-semibold uppercase leading-5 tracking-wide text-foreground";

const VIEW: Record<Side, { tab: string; title: string; empty: string; totals: Total[] }> = {
  buyer: {
    tab: "Buying",
    title: "What you bought",
    empty: "Nothing yet. Orders you pay for online will show here.",
    totals: [
      { name: "Held by the bank", detail: "Money you paid for orders not yet delivered.", amount: null },
      { name: "Refunds on the way", detail: "Refunds the bank is sending back to you.", amount: null },
      { name: "Refunded to you", detail: "Refunds the bank has confirmed.", amount: null },
    ],
  },
  seller: {
    tab: "Selling",
    title: "What you sold",
    empty: "No online sales yet.",
    totals: [
      { name: "Held by the bank", detail: "Money buyers paid for orders you have not yet delivered.", amount: "₦90,000" },
      { name: "Payments on the way", detail: "Payments the bank is sending to you.", amount: "₦232,593" },
      { name: "Paid to you", detail: "Payments the bank has confirmed.", amount: "₦149" },
      { name: "EEA54 fees", detail: "Marketplace fees taken from your sales.", amount: "₦11" },
    ],
  },
};

const SAMPLE_ROWS: SampleRow[] = [
  { date: "27 Dec 2026", payment: "Buyer paid", order: "EEA54-ORD-MY610J90MZL", amount: "₦90,000", state: "Held by the bank" },
  { date: "27 Dec 2026", payment: "Payment to you", order: "EEA54-ORD-MY610J76EYF", amount: "₦232,500", state: "Sent to the bank" },
  { date: "27 Dec 2026", payment: "EEA54 fee", order: "EEA54-ORD-MY610J76EYF", amount: "₦17,500", state: "Sent to the bank" },
  { date: "27 Dec 2026", payment: "Buyer paid", order: "EEA54-ORD-MY610J76EYF", amount: "₦250,000", state: "Instructions sent" },
  { date: "27 Dec 2026", payment: "Payment to you", order: "EEA54-ORD-MY610J5DALD", amount: "₦93", state: "Waiting to be sent" },
  { date: "27 Dec 2026", payment: "EEA54 fee", order: "EEA54-ORD-MY610J5DALD", amount: "₦7", state: "Waiting to be sent" },
  { date: "27 Dec 2026", payment: "Buyer paid", order: "EEA54-ORD-MY610J5DALD", amount: "₦100", state: "Instructions sent" },
  { date: "27 Dec 2026", payment: "Buyer paid", order: "EEA54-ORD-MY610J2PG48", amount: "₦50", state: "Settled" },
  { date: "27 Dec 2026", payment: "Payment to you", order: "EEA54-ORD-MY610IY45I0", amount: "₦56", state: "Confirmed by the bank" },
  { date: "27 Dec 2026", payment: "EEA54 fee", order: "EEA54-ORD-MY610IY45I0", amount: "₦4", state: "Confirmed by the bank" },
  { date: "27 Dec 2026", payment: "Buyer paid", order: "EEA54-ORD-MY610IY45I0", amount: "₦100", state: "Settled" },
  { date: "27 Dec 2026", payment: "EEA54 fee", order: "EEA54-ORD-MY610IRRKK5", amount: "₦7", state: "Confirmed by the bank" },
  { date: "27 Dec 2026", payment: "Payment to you", order: "EEA54-ORD-MY610IRRKK5", amount: "₦93", state: "Confirmed by the bank" },
  { date: "27 Dec 2026", payment: "Buyer paid", order: "EEA54-ORD-MY610IRRKK5", amount: "₦100", state: "Settled" },
];

const COLUMNS = ["Date", "Payment", "Order", "Amount", "Where it is"];

function WalletPage() {
  const [side, setSide] = useState<Side>("seller");
  const view = VIEW[side];
  return (
    <>
      <PageHero eyebrow="EEA54.Africa marketplace · Coming soon" title="GFA Wallet" body="Your payments, reports and payouts in one place.">
        <Crumbs items={[{ label: "GFA Wallet" }]} />
      </PageHero>
      <Section>
        <p role="note" className="rounded-xl border border-border bg-card p-5 text-base">
          <strong>Status: Coming soon.</strong> GFA Wallet will come through licensed partners; EEA54 does not hold these licences itself. It will record your payments and send instructions to the bank. It holds no money. A licensed bank will hold the money, and no bank partner has been announced. <strong>Online payment is not open yet. No real money moves.</strong>
        </p>

        <section aria-labelledby="wallet-report" className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="wallet-report" className="m-0! text-2xl font-bold">{view.title}</h2>
              {side === "seller" ? <span className={SAMPLE_BADGE}>Sample</span> : null}
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div role="group" aria-label="Report" className="flex rounded-md border border-border p-1">
                {(["buyer", "seller"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={side === s}
                    onClick={() => setSide(s)}
                    className={`min-h-11 cursor-pointer rounded border-0 px-4 text-base font-semibold ${side === s ? "bg-primary text-primary-foreground" : "bg-transparent text-foreground"}`}
                  >
                    {VIEW[s].tab}
                  </button>
                ))}
              </div>
              <button type="button" disabled className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-background px-4 text-base font-semibold text-muted-foreground">
                <Download className="size-4" aria-hidden="true" />
                Download report
              </button>
            </div>
          </div>

          <dl className="mt-6 grid gap-x-8 gap-y-5 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-4">
            {view.totals.map(({ name, detail, amount }) => (
              <div key={name}>
                <dt className="flex flex-wrap items-center gap-2 font-semibold">
                  {name}
                  {amount ? <span className={SAMPLE_BADGE}>Sample</span> : null}
                </dt>
                <dd className="m-0! mt-1! text-sm text-muted-foreground">
                  {amount ? <span className="mb-1 block text-2xl font-extrabold text-foreground">{amount}</span> : null}
                  {detail}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Payments">
            <table className="w-full text-left text-sm sm:min-w-[640px] sm:text-base">
              <thead>
                <tr className="border-b border-border">
                  {COLUMNS.map((c) => <th key={c} scope="col" className="py-3 pr-2 font-semibold sm:pr-4">{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {side === "seller" ? SAMPLE_ROWS.map((row) => (
                  <tr key={`${row.order}-${row.payment}`} className="border-b border-border">
                    <td className="whitespace-nowrap py-3 pr-2 sm:pr-4">{row.date}</td>
                    <td className="py-3 pr-2 sm:pr-4">
                      <span className="flex flex-wrap items-center gap-2"><span className={SAMPLE_BADGE}>Sample</span>{row.payment}</span>
                    </td>
                    <td className="py-3 pr-2 font-semibold sm:pr-4">{row.order}</td>
                    <td className="whitespace-nowrap py-3 pr-2 font-semibold sm:pr-4">{row.amount}</td>
                    <td className="py-3">{row.state}</td>
                  </tr>
                )) : (
                  <tr className="border-b border-border">
                    <td colSpan={COLUMNS.length} className="py-6 text-muted-foreground">{view.empty}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {side === "seller"
              ? "Every amount and row above is a sample from the supplied design. No real orders, payments or bank instructions exist; online payment is not open."
              : "Amounts appear here only after online payment opens. Your monthly report can then be downloaded."}
          </p>
        </section>

        <h2 className="mt-12! text-2xl font-bold">How it works</h2>
        <ol className="mt-6 grid list-none gap-6 p-0! sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([name, detail], i) => (
            <li key={name} className="border-t-2 border-primary pt-4">
              <h3 className="text-lg font-bold">{i + 1}. {name}</h3>
              <p className="mt-1 text-muted-foreground">{detail}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-muted-foreground">Wallet terms, buyer protection, refund and insurance policies are still being drafted and will be published before the wallet opens.</p>
      </Section>
      <Section tone="surface">
        <h2 className="text-2xl font-bold">Until the wallet opens</h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">Agree price and payment with the seller, in writing. There is no balance to top up and nothing to withdraw; only the bank's confirmation will change a report.</p>
        <a href={eeaQuoteHref("GFA Wallet: tell me when it opens")} className={`${quoteButton} mt-6`}>Tell me when it opens →</a>
        <p className="mt-3 text-sm text-muted-foreground">You get a request reference. Nothing is paid.</p>
      </Section>
      <MarketplaceFooter />
    </>
  );
}
