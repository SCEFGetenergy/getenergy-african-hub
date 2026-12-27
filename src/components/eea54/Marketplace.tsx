import type { ReactNode } from "react";
import { Section } from "@/components/site/ui-bits";
import { EEA_HELP, EEA_SAMPLE_NOTE, eeaQuoteHref, formatEeaPrice, priceValidity, type EeaProduct } from "@/lib/eea54";

const btn = "inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold";

export function PriceLine({ product }: { product: EeaProduct }) {
  const p = product.price;
  if (!p) return <p className="text-lg font-bold text-foreground">Price on request</p>;
  return (
    <div>
      <p className="text-lg font-bold text-foreground">{formatEeaPrice(p)}</p>
      <p className="text-xs text-muted-foreground">{[p.unit, priceValidity(p)].filter(Boolean).join(" · ")}</p>
    </div>
  );
}

export function ProductCard({ product }: { product: EeaProduct }) {
  return (
    <li className="flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-card p-5">
      <p className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        <span className="truncate">{product.brand}</span>
        <span className="shrink-0 rounded-full bg-brand-green-soft px-2.5 py-0.5 text-xs font-bold text-foreground">
          {product.sample ? "Sample" : product.supplier}
        </span>
      </p>
      <h3 className="text-base font-semibold leading-snug">
        <a href={`/eea54/product/${product.slug}`} className="hover:underline">{product.name}</a>
      </h3>
      <p className="flex-1 text-sm text-muted-foreground">{product.summary}</p>
      <PriceLine product={product} />
      <p className="text-xs text-muted-foreground">{product.city}, Nigeria</p>
      <a href={eeaQuoteHref(product.name)} className={`${btn} border border-primary text-primary hover:bg-accent`}>
        {product.price ? "Request a written quote" : "Get a price"} →
      </a>
    </li>
  );
}

export function ProductGrid({ products }: { products: EeaProduct[] }) {
  return <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.slug} product={p} />)}</ul>;
}

export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mt-6 text-sm text-primary-foreground/80">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <li><a href="/energy-ecommerce" className="underline">EEA54 marketplace</a></li>
        {items.map((i) => (
          <li key={i.label} className="flex items-center gap-2">
            <span aria-hidden>›</span>
            {i.href ? <a href={i.href} className="underline">{i.label}</a> : <span aria-current="page">{i.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function MarketplaceFooter({ children }: { children?: ReactNode }) {
  return (
    <Section tone="surface">
      {children}
      <p className="text-sm text-muted-foreground">
        EEA54.Africa is a separate marketplace that GET Energy takes part in. It is in pilot development and takes no payment yet: agree price and payment with the seller, in writing.{" "}
        <a className="underline" href="/eea54/wallet">GFA Wallet is coming soon</a>.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{EEA_SAMPLE_NOTE}</p>
      <p className="mt-2 text-sm text-muted-foreground">
        EEA54 help desk: <a className="underline" href={`tel:${EEA_HELP.tel}`}>{EEA_HELP.phone}</a> ·{" "}
        <a className="underline" href={`mailto:${EEA_HELP.email}`}>{EEA_HELP.email}</a>
      </p>
    </Section>
  );
}

export function MissingListing() {
  return (
    <Section>
      <h1 className="text-2xl font-bold">Listing not found</h1>
      <a href="/energy-ecommerce" className="mt-4 inline-block text-primary underline">Back to the EEA54 marketplace</a>
    </Section>
  );
}

export const quoteButton = `${btn} bg-brand-green text-white hover:brightness-110`;
