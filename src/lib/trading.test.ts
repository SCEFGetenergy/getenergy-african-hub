import { describe, expect, it } from 'vitest';
import { alertMet, result, riskPlan } from './trading';

describe('GETS Trading planning tools', () => {
  it('sizes a position from the cash the visitor is willing to risk', () => {
    expect(riskPlan(1000, 2, 100, 95, 110)).toEqual({ cash: 20, distance: 5, units: 4, ratio: 2 });
  });
  it('refuses a plan without a stop distance or with a target on the stop side', () => {
    expect(riskPlan(1000, 2, 100, 100, null)).toBeNull();
    expect(riskPlan(1000, 2, 100, 95, 90)).toBeNull();
  });
  it('works out a practice trade result by side and leaves open trades blank', () => {
    const base = { id: 'a', date: '2026-12-27', symbol: 'EURUSD', type: 'Practice', qty: 10, note: '' };
    expect(result({ ...base, side: 'Long', entry: 100, exit: 105 })).toBe(50);
    expect(result({ ...base, side: 'Short', entry: 100, exit: 105 })).toBe(-50);
    expect(result({ ...base, side: 'Long', entry: 100, exit: null })).toBeNull();
  });
  it('marks a price level as reached only on its own side', () => {
    const plan = { id: 'a', symbol: 'EURUSD', threshold: 1.1, note: '', last: '' };
    expect(alertMet({ ...plan, direction: 'above' }, 1.1)).toBe(true);
    expect(alertMet({ ...plan, direction: 'below' }, 1.2)).toBe(false);
  });
});
