import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/ui-bits";
import { Crumbs, MarketplaceFooter, MissingListing, ProductGrid, quoteButton } from "@/components/eea54/Marketplace";
import { eeaQuoteHref, eeaStore, productsInStore } from "@/lib/eea54";

export const Route = createFileRoute("/eea54/store/$slug")({
  loader: ({ params }) => {
    const store = eeaStore(params.slug);
    if (!store) throw notFound();
    return { store, products: productsInStore(store.slug) };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Listing not found | EEA54 marketplace" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.store.name} store | EEA54 marketplace | GetEnergy`;
    const description = `${loaderData.store.name}${loaderData.store.sample ? " (sample store)" : ""} on the EEA54.Africa marketplace. See its listings and ask for a written quote.`;
    const url = `https://getenergy.ng/eea54/store/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  notFoundComponent: MissingListing,
  component: StorePage,
});

function StorePage() {
  const { store, products } = Route.useLoaderData();
  return (
    <>
      <PageHero
        eyebrow={`EEA54.Africa store · ${store.country}${store.sample ? " · Sample" : ""}`}
        title={store.name}
        body={store.tagline || "Listings from this store on the EEA54.Africa marketplace."}
      >
        <Crumbs items={[{ label: store.name }]} />
      </PageHero>
      <Section>
        <p className="mb-6 text-muted-foreground">
          {store.sample
            ? "This is a sample store shown while the marketplace is in pilot development. Every store gets the same page and follows the same rules."
            : "Price, stock and delivery are confirmed by written quotation. Every store gets the same page and follows the same rules."}
        </p>
        <ProductGrid products={products} />
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={eeaQuoteHref(`Products from ${store.name}`)} className={quoteButton}>Ask this store for a price →</a>
          {store.slug === "get-auto" ? (
            <a href="/ev#vehicle-showroom" className="inline-flex min-h-11 items-center font-semibold text-primary underline">Explore the GET Auto vehicle showroom →</a>
          ) : null}
        </div>
      </Section>
      <MarketplaceFooter />
    </>
  );
}
