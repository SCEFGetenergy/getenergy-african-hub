import { describe, expect, it } from 'vitest';
import { tradingMarket, tradingView } from './trading';

describe('GETS Trading navigation', () => {
  it('defaults invalid view state to the research dashboard', () => {
    expect(tradingView(undefined)).toBe('dashboard');
    expect(tradingView('broker-execution')).toBe('dashboard');
    expect(tradingView('journal')).toBe('journal');
  });
  it('limits market selection to the five requested research areas', () => {
    expect(tradingMarket('renewables')).toBe('renewables');
    expect(tradingMarket('mobility')).toBe('mobility');
    expect(tradingMarket('unknown')).toBe('forex');
  });
});
