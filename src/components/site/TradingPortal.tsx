import { getRouteApi, Link } from '@tanstack/react-router';
import { TRADING_MARKETS, TRADING_VIEWS, tradingMarket, tradingView } from '@/lib/trading';

const route = getRouteApi('/trading');
const learning = [
  { title: 'Understand the instrument', body: 'Distinguish owning a share from trading a leveraged derivative. Read contract terms, fees and the provider’s disclosures before making any decision.' },
  { title: 'Research before acting', body: 'Separate facts, forecasts and opinions. Check the source, publication date and assumptions. A chart or an AI-generated summary is not a guarantee of future performance.' },
  { title: 'Plan for losses', body: 'Consider how much you could lose, including costs and price gaps. Leverage can amplify losses. Do not commit money you cannot afford to lose.' },
  { title: 'Check your provider', body: 'Independently verify the broker’s identity, authorisation, jurisdiction and withdrawal terms. Never share account passwords, payment PINs or access keys in chat.' },
];

export function TradingPortal() {
  const search = route.useSearch();
  const view = tradingView(search.view);
  const market = tradingMarket(search.market);
  const selected = TRADING_MARKETS.find(item => item.key === market) ?? TRADING_MARKETS[0];
  const heading = TRADING_VIEWS.find(item => item.key === view)?.name ?? 'Dashboard';
  return <div className="gets-portal">
    <section className="gets-hero">
      <div className="wrap gets-hero-grid">
        <div><p className="eyebrow">GET ENERGY · FINANCIAL MARKETS</p><h1>GETS TRADING</h1><p className="gets-tagline">Trade Smart. Think Global.</p><p>Explore global forex markets, energy stocks, renewable energy investments and intelligent market research.</p><div className="gets-pills"><span>Research</span><span>Education</span><span>No brokerage on this site</span></div></div>
        <div className="gets-screen"><p>FINANCIAL MARKETS INTELLIGENCE CENTRE</p><svg viewBox="0 0 500 160" aria-hidden="true"><path className="gets-grid" d="M0 40H500M0 80H500M0 120H500M100 0V160M200 0V160M300 0V160M400 0V160"/><path className="gets-line" d="M0 120 40 100 75 115 120 70 155 95 200 55 240 72 280 32 330 60 375 20 420 42 465 12 500 30"/></svg><p className="gets-graphic-note">Illustrative market graphic — not live trading data</p><div className="gets-pills"><span>FOREX</span><span>ENERGY STOCKS</span><span>COMMODITIES</span></div></div>
      </div>
    </section>
    <div className="wrap gets-workspace">
      <nav className="gets-nav" aria-label="GETS Trading navigation">{TRADING_VIEWS.map(item => <Link key={item.key} to="/trading" search={{ view: item.key }} aria-current={view === item.key ? 'page' : undefined}>{item.name}</Link>)}</nav>
      <section className="gets-content" aria-labelledby="gets-view-title">
        <p className="eyebrow">GETS Trading · {view === 'dashboard' ? 'Research & education' : heading}</p><h2 id="gets-view-title">{view === 'dashboard' ? 'Financial Markets Intelligence Centre' : heading}</h2>
        {view === 'dashboard' && <>
          <p className="muted">Start with a market, understand the risks, and explore research resources. No live feed or broker account is connected.</p>
          <div className="gets-cards">{TRADING_MARKETS.map(item => <Link className="gets-card" key={item.key} to="/trading" search={{ view: 'markets', market: item.key }}><span className="gets-status">Research guide</span><h3>{item.name}</h3><p>{item.body}</p><b>Explore market →</b></Link>)}</div>
          <div className="gets-callout"><h3>Build knowledge before taking risk</h3><p>Use the learning guides and risk checklist before considering any market exposure.</p><Link className="btn green" to="/trading" search={{ view: 'risk' }}>Review risk management →</Link></div>
        </>}
        {view === 'markets' && <>
          <nav className="gets-market-nav" aria-label="Market categories">{TRADING_MARKETS.map(item => <Link key={item.key} to="/trading" search={{ view: 'markets', market: item.key }} aria-current={market === item.key ? 'page' : undefined}>{item.name}</Link>)}</nav>
          <article className="gets-card"><span className="gets-status">Educational research · no live prices</span><h3>{selected.name}</h3><p>{selected.body}</p><h4>Questions to investigate</h4><ul>{selected.questions.map(question => <li key={question}>{question}</li>)}</ul><p>There are no buy or sell recommendations here. Verify information using current primary sources.</p>{market === 'forex' && <a className="gets-resource" href="https://www.tradingview.com/markets/currencies/" target="_blank" rel="noopener noreferrer">Open TradingView forex research ↗</a>}</article>
        </>}
        {(view === 'risk' || view === 'academy') && <>
          <p className="muted">Educational guidance only — not personalised investment advice or a certified trading programme.</p>
          <div className="gets-lessons">{learning.map(item => <details key={item.title}><summary>{item.title}</summary><p>{item.body}</p></details>)}</div>
          {view === 'risk' ? <div className="gets-callout"><h3>Before making a trading decision</h3><ul><li>Check your own risk tolerance and financial circumstances.</li><li>Read the instrument’s terms and understand fees and leverage.</li><li>Consider concentration, liquidity, volatility and potential losses.</li><li>Seek independent qualified advice when needed.</li></ul></div> : <div className="gets-callout"><h3>GET Academy</h3><p>Browse the existing programme catalogue. Trading-specific courses, dates, fees and qualifications have not been confirmed.</p><Link className="btn green" to="/training-certification" hash="programmes">Explore Programmes →</Link></div>}
        </>}
        {view === 'platforms' && <>
          <p className="muted">External resources, not connected accounts. No partnership or endorsement is implied.</p><div className="gets-cards">
            <article className="gets-card"><span className="gets-status">External resource</span><h3>TradingView</h3><p>Visit the provider’s forex research page. Charts and data remain on the provider’s site; GETS Trading has no embedded live feed.</p><a className="gets-resource" href="https://www.tradingview.com/markets/currencies/" target="_blank" rel="noopener noreferrer">Visit TradingView ↗</a></article>
            <article className="gets-card"><span className="gets-status">Broker connection not configured</span><h3>MetaTrader 5</h3><p>Explore the platform’s own documentation. Any demo or live trading requires an independently selected supported broker; you cannot trade through GET Energy.</p><a className="gets-resource" href="https://www.metatrader5.com/en/trading-platform" target="_blank" rel="noopener noreferrer">Read MetaTrader 5 documentation ↗</a></article>
          </div>
        </>}
        {view === 'intelligence' && <Status title="AI research is not connected" body="Automated daily research and opportunity monitoring require a verified market-data source and a configured AI service. No AI forecasts, signals or recommendations are generated here."/>}
        {view === 'alerts' && <Status title="No trading alerts are active" body="Price triggers and notifications require a connected market-data provider and saved alert settings. This portal does not simulate alerts or accept subscriptions yet."/>}
        {view === 'calendar' && <Status title="Economic calendar not connected" body="A sourced event feed is required before announcements, forecasts and release times can appear here. No sample events are presented as current market news."/>}
        {view === 'journal' && <Status title="Trading journal not available yet" body="Private journal entries and performance tracking require account-linked storage. No trades, balances or performance results are saved or simulated here."/>}
        {view === 'account' && <><Status title="Your GET Energy account" body="Use the existing account area for your service requests. Broker balances, watchlists and trading history are not connected to this account."/><Link className="btn green" to="/account" search={{}}>Open my GET Energy account →</Link></>}
        <div className="gets-disclaimer"><strong>Research and education only.</strong> GETS Trading is not a licensed broker and does not execute trades, hold investment funds or provide personalised investment advice. Markets carry risk; returns are not guaranteed. GET Energy never asks for payment by email or chat; only pay through a method our team confirms in writing.</div>
      </section>
    </div>
  </div>;
}
function Status({ title, body }: { title: string; body: string }) {
  return <div className="gets-callout"><span className="gets-status">Not connected</span><h3>{title}</h3><p>{body}</p><Link className="gets-resource" to="/trading" search={{ view: 'academy' }}>Explore learning guides →</Link></div>;
}
