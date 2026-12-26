export const TRADING_VIEWS = [
  { key: 'dashboard', name: 'Dashboard' },
  { key: 'markets', name: 'Markets' },
  { key: 'intelligence', name: 'AI Market Intelligence' },
  { key: 'alerts', name: 'Trading Alerts' },
  { key: 'calendar', name: 'Economic Calendar' },
  { key: 'journal', name: 'Trading Journal' },
  { key: 'risk', name: 'Risk Management' },
  { key: 'academy', name: 'Trading Academy' },
  { key: 'platforms', name: 'Trading Platforms' },
  { key: 'account', name: 'Account' },
] as const;
export const TRADING_MARKETS = [
  { key: 'forex', name: 'Forex Markets', body: 'Study currency pairs, exchange-rate drivers and the risks of leveraged forex trading.', questions: ['Which currencies are involved?', 'What economic events could affect this pair?', 'What are the spread, leverage and potential loss?'] },
  { key: 'energy', name: 'Energy Stocks', body: 'Research energy companies using their published reports, business models and financial disclosures.', questions: ['How does the company earn revenue?', 'How exposed is it to energy prices?', 'What do its latest financial statements disclose?'] },
  { key: 'renewables', name: 'Renewable Energy Stocks', body: 'Explore renewable-energy businesses, project economics and the risks of emerging technologies.', questions: ['Which technologies and markets does it serve?', 'How are projects financed?', 'What policy, execution and supply-chain risks exist?'] },
  { key: 'mobility', name: 'EV & Mobility Stocks', body: 'Research vehicle, battery and charging businesses without treating product popularity as investment advice.', questions: ['What are its revenue and cash-flow trends?', 'How competitive is its market?', 'What manufacturing and funding risks are disclosed?'] },
  { key: 'commodities', name: 'Energy Commodities', body: 'Learn how supply, demand, inventories and geopolitical events influence energy commodities.', questions: ['Is the instrument physical, a future or a derivative?', 'What are its expiry and contract terms?', 'How could volatility and leverage affect losses?'] },
] as const;
export type TradingView = typeof TRADING_VIEWS[number]['key'];
export type TradingMarket = typeof TRADING_MARKETS[number]['key'];
export function tradingView(value: unknown): TradingView {
  return TRADING_VIEWS.find(item => item.key === value)?.key ?? 'dashboard';
}
export function tradingMarket(value: unknown): TradingMarket {
  return TRADING_MARKETS.find(item => item.key === value)?.key ?? 'forex';
}
