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

const VIEW: Record<Side, { tab: string; title: string; empty: string; totals: [string, string][] }> = {
  buyer: {
    tab: "Buying",
    title: "What you bought",
    empty: "Nothing yet. Orders you pay for online will show here.",
    totals: [
      ["Held by the bank", "Money you paid for orders not yet delivered."],
      ["Refunds on the way", "Refunds the bank is sending back to you."],
      ["Refunded to you", "Refunds the bank has confirmed."],
    ],
  },
  seller: {
    tab: "Selling",
    title: "What you sold",
    empty: "No online sales yet.",
    totals: [
      ["Held by the bank", "Money buyers paid for orders you have not yet delivered."],
      ["Payments on the way", "Payments the bank is sending to you."],
      ["Paid to you", "Payments the bank has confirmed."],
      ["EEA54 fees", "Marketplace fees taken from your sales."],
    ],
  },
};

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
            <h2 id="wallet-report" className="m-0! text-2xl font-bold">{view.title}</h2>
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
            {view.totals.map(([name, detail]) => (
              <div key={name}>
                <dt className="font-semibold">{name}</dt>
                <dd className="m-0! mt-1! text-sm text-muted-foreground">{detail}</dd>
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
                <tr className="border-b border-border">
                  <td colSpan={COLUMNS.length} className="py-6 text-muted-foreground">{view.empty}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Amounts appear here only after online payment opens. Your monthly report can then be downloaded.</p>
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
