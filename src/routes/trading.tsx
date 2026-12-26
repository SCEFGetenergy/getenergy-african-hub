import { createFileRoute } from '@tanstack/react-router';
import { TradingPortal } from '@/components/site/TradingPortal';
import { tradingMarket, tradingView } from '@/lib/trading';

const title = 'GETS Trading | Financial Markets Intelligence Centre';
const description = 'Explore forex, energy stocks, renewable energy, mobility and commodities research with GETS Trading. Education and research, not brokerage or live trading.';
export const Route = createFileRoute('/trading')({
  validateSearch: (s: Record<string, unknown>): { view?: string; market?: string } => ({
    ...(typeof s['view'] === 'string' ? { view: tradingView(s['view']) } : {}),
    ...(typeof s['market'] === 'string' ? { market: tradingMarket(s['market']) } : {}),
  }),
  head: () => ({
    meta: [
      { title }, { name: 'description', content: description },
      { property: 'og:title', content: title }, { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' }, { property: 'og:url', content: 'https://getenergy.ng/trading' },
      { name: 'twitter:card', content: 'summary' },
    ],
    links: [{ rel: 'canonical', href: 'https://getenergy.ng/trading' }],
  }),
  component: TradingPortal,
});
