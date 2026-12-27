import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHero, Section } from "@/components/site/ui-bits";
import { Crumbs, MarketplaceFooter, MissingListing, ProductGrid, quoteButton } from "@/components/eea54/Marketplace";
import { EEA_CATEGORIES, eeaCategory, eeaQuoteHref, productsInCategory } from "@/lib/eea54";

export const Route = createFileRoute("/eea54/category/$slug")({
  loader: ({ params }) => {
    const category = eeaCategory(params.slug);
    if (!category) throw notFound();
    return { category, products: productsInCategory(category.slug) };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Listing not found | EEA54 marketplace" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.category.label} | EEA54 marketplace | GET Energy`;
    const description = `${loaderData.category.blurb} Compare listings on the EEA54.Africa marketplace and ask for a written quote.`;
    const url = `https://getenergy.ng/eea54/category/${params.slug}`;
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
  component: CategoryPage,
});

function CategoryPage() {
  const { category, products } = Route.useLoaderData();
  return (
    <>
      <PageHero eyebrow="EEA54.Africa marketplace · Pilot in development" title={category.label} body={category.blurb}>
        <Crumbs items={[{ label: category.label }]} />
      </PageHero>
      <Section>
        {products.length > 0 ? (
          <>
            <p className="mb-6 text-muted-foreground">Most listings are samples for now. Ask for a quote to get a real price.</p>
            <ProductGrid products={products} />
          </>
        ) : (
          <p className="max-w-2xl text-lg text-muted-foreground">Nothing is listed here yet. Tell us what you need and we will ask sellers for a written quote.</p>
        )}
        <a href={eeaQuoteHref(category.label)} className={`${quoteButton} mt-8`}>Ask for quotes in this category →</a>
      </Section>
      <Section tone="surface">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold">What you can ask for</h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {category.groups.map(([name, detail]) => (
                <li key={name} className="py-3">
                  <a href={eeaQuoteHref(name)} className="font-semibold text-primary hover:underline">{name}</a>
                  <p className="text-sm text-muted-foreground">{detail}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-bold">What to check before you pay</h2>
            <ol className="mt-4 space-y-4">
              {category.checks.map(([name, detail], i) => (
                <li key={name} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2">
                  <span aria-hidden className="text-2xl font-bold leading-none text-brand-green">{i + 1}</span>
                  <div><h3 className="font-semibold">{name}</h3><p className="text-sm text-muted-foreground">{detail}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>
      <MarketplaceFooter>
        <h2 className="text-xl font-bold">More categories</h2>
        <ul className="mb-8 mt-4 flex flex-wrap gap-2">
          {EEA_CATEGORIES.filter((c) => c.slug !== category.slug).map((c) => (
            <li key={c.slug}>
              <a href={`/eea54/category/${c.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-sm font-semibold hover:border-primary">{c.label}</a>
            </li>
          ))}
        </ul>
      </MarketplaceFooter>
    </>
  );
}
