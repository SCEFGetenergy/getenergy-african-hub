import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/ui-bits";
import { Crumbs, MarketplaceFooter, quoteButton } from "@/components/eea54/Marketplace";
import { eeaQuoteHref } from "@/lib/eea54";

const TITLE = "GFA Wallet (coming soon) | EEA54 marketplace | GET Energy";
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

const REPORT: [string, string][] = [
  ["Held by the bank", "Money paid for orders that are not yet delivered."],
  ["On the way", "Payments to sellers and refunds to buyers that the bank is sending."],
  ["Paid or refunded", "What has reached the seller, or gone back to the buyer."],
  ["Download report", "One file for each month of buying or selling."],
];

const NEVER = [
  "It will hold no money. A licensed bank will.",
  "It will have no balance to top up and nothing to withdraw.",
  "Only the bank's confirmation will change a report.",
];

function WalletPage() {
  return (
    <>
      <PageHero eyebrow="EEA54.Africa marketplace · Coming soon" title="GFA Wallet" body="Your payments, reports and payouts in one place. It is not open yet.">
        <Crumbs items={[{ label: "GFA Wallet" }]} />
      </PageHero>
      <Section>
        <p role="note" className="max-w-3xl rounded-xl border border-border bg-card p-5 text-base">
          <strong>Online payment is not open yet. No money moves on this site.</strong> GFA Wallet is planned for EEA54.Africa and no bank partner has been announced. Until it opens, agree price and payment with the seller, in writing.
        </p>
        <h2 className="mt-12! text-2xl font-bold">How it will work</h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([name, detail], i) => (
            <li key={name} className="border-t-2 border-primary pt-4">
              <h3 className="text-lg font-bold">{i + 1}. {name}</h3>
              <p className="mt-1 text-muted-foreground">{detail}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section tone="surface">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold">What your report will show</h2>
            <dl className="mt-4 divide-y divide-border border-y border-border">
              {REPORT.map(([name, detail]) => (
                <div key={name} className="py-3">
                  <dt className="font-semibold">{name}</dt>
                  <dd className="text-sm text-muted-foreground">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-2xl font-bold">What it will not do</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
              {NEVER.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <a href={eeaQuoteHref("GFA Wallet: tell me when it opens")} className={`${quoteButton} mt-8`}>Tell me when it opens →</a>
            <p className="mt-3 text-sm text-muted-foreground">You get a request reference. Nothing is paid.</p>
          </div>
        </div>
      </Section>
      <MarketplaceFooter />
    </>
  );
}
