import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/ui-bits";
import { Crumbs, MarketplaceFooter, MissingListing, PriceLine, ProductGrid, quoteButton } from "@/components/eea54/Marketplace";
import { eeaCategory, eeaProduct, eeaQuoteHref, productsInCategory } from "@/lib/eea54";

export const Route = createFileRoute("/eea54/product/$slug")({
  loader: ({ params }) => {
    const product = eeaProduct(params.slug);
    if (!product) throw notFound();
    const related = productsInCategory(product.category).filter((p) => p.slug !== product.slug).slice(0, 4);
    return { product, related, category: eeaCategory(product.category) };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Listing not found | EEA54 marketplace" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.product.name} | EEA54 marketplace | GET Energy`;
    const description = `${loaderData.product.summary} ${loaderData.product.sample ? "Sample listing: ask for a quote to get a real price." : "Price, stock and delivery confirmed by written quotation."}`;
    const url = `https://getenergy.ng/eea54/product/${params.slug}`;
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
  component: ProductPage,
});

function ProductPage() {
  const { product, related, category } = Route.useLoaderData();
  const facts = [
    ["Brand", product.brand],
    ...(product.model ? [["Model", product.model]] : []),
    ...(product.origin ? [["Made in", product.origin]] : []),
    ...(product.warranty ? [["Warranty (as listed)", product.warranty]] : []),
    ...product.specs,
  ];
  return (
    <>
      <PageHero
        eyebrow={product.sample ? "EEA54.Africa · Sample listing" : `EEA54.Africa · Listed by ${product.supplier}`}
        title={product.name}
        body={product.summary}
      >
        <Crumbs items={[...(category ? [{ label: category.label, href: `/eea54/category/${category.slug}` }] : []), { label: product.name }]} />
      </PageHero>
      <Section>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <h2 className="text-xl font-bold">Details</h2>
            <dl className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
              {facts.map(([label, value]) => (
                <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[200px_minmax(0,1fr)]">
                  <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
                  <dd className="text-sm break-words">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-muted-foreground">
              {product.note ?? "Figures are the maker’s or supplier’s. This is a sample listing: your written quote gives the real price, stock and delivery."}
            </p>
          </div>
          <aside className="h-fit rounded-xl border border-border bg-card p-6">
            <PriceLine product={product} />
            <p className="mt-3 text-sm text-muted-foreground">
              Store: <a className="font-semibold text-primary underline" href={`/eea54/store/${product.supplierSlug}`}>{product.supplier}</a>
              {product.sample ? " (sample)" : ""} · {product.city}, Nigeria
            </p>
            <a href={eeaQuoteHref(product.name)} className={`${quoteButton} mt-5 w-full`}>
              {product.price ? "Request a written quote" : "Get a price"} →
            </a>
            <p className="mt-3 text-xs text-muted-foreground">Free to ask. No account needed. No payment is taken on this site.</p>
          </aside>
        </div>
      </Section>
      {related.length ? (
        <Section tone="surface">
          <h2 className="mb-6 text-xl font-bold">More in {category?.label ?? "this category"}</h2>
          <ProductGrid products={related} />
        </Section>
      ) : null}
      <MarketplaceFooter />
    </>
  );
}
