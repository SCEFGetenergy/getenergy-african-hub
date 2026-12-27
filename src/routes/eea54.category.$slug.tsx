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
        <p className="mb-6 text-muted-foreground">Most listings are samples for now. Ask for a quote to get a real price.</p>
        <ProductGrid products={products} />
        <a href={eeaQuoteHref(category.label)} className={`${quoteButton} mt-8`}>Ask for quotes in this category →</a>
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
