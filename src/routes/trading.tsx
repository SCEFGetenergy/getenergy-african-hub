import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { TradingPortal, VIEWS, type View } from "@/components/trading/TradingPortal";
import { MARKETS, type Market } from "@/lib/trading";

type Search = { view?: View; market?: Market };

export const Route = createFileRoute("/trading")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(typeof s["view"] === "string" && s["view"] in VIEWS ? { view: s["view"] as View } : {}),
    ...(MARKETS.includes(s["market"] as Market) ? { market: s["market"] as Market } : {}),
  }),
  head: () => ({
    meta: [
      { title: "GETS Trading | Market Research & Planning Tools | GET Energy" },
      { name: "description", content: "Follow forex, energy, clean technology and commodities with a watchlist, price plans, trading journal and risk calculator. For research and learning only." },
      { property: "og:title", content: "GETS Trading | GET Energy" },
      { property: "og:url", content: "https://getenergy.ng/trading" },
    ],
    links: [{ rel: "canonical", href: "https://getenergy.ng/trading" }],
  }),
  component: TradingPage,
});

function TradingPage() {
  const { view = "markets", market } = Route.useSearch();
  const navigate = useNavigate();
  return <TradingPortal view={view} market={market ?? "Watchlist"} onView={(v) => navigate({ to: "/trading", search: v === "markets" ? {} : { view: v }, resetScroll: false })} />;
}
