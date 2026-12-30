import { describe, expect, it } from 'vitest';
import { isReactPage } from './page-routing';

describe('request-answer route ownership', () => {
  it('renders request references through the React outlet', () => {
    expect(isReactPage('/r/GE-2611-01096')).toBe(true);
    expect(isReactPage('/r/GETELEC-20261128-1234')).toBe(true);
  });
  it('renders the assistant and live chat through the React outlet', () => {
    expect(isReactPage('/damilola')).toBe(true);
    expect(isReactPage('/damilola/abc')).toBe(true);
    expect(isReactPage('/chat')).toBe(true);
    expect(isReactPage('/chatter')).toBe(false);
  });
  it('renders account recovery through the React outlet', () => {
    expect(isReactPage('/forgot-password')).toBe(true);
    expect(isReactPage('/reset-password')).toBe(true);
    expect(isReactPage('/academy/reset-password')).toBe(true);
  });
  it('does not consume unrelated legacy or unknown routes', () => {
    expect(isReactPage('/register')).toBe(false);
    expect(isReactPage('/renewables-bess')).toBe(false);
    expect(isReactPage('/random-missing-page')).toBe(false);
    expect(isReactPage('/answers-missing')).toBe(false);
  });
});
describe('EEA54 marketplace route ownership', () => {
  it('renders category, product and store pages through the React outlet', () => {
    expect(isReactPage('/eea54/category/vehicles')).toBe(true);
    expect(isReactPage('/eea54/product/baic-x55-apex')).toBe(true);
    expect(isReactPage('/eea54/store/get-auto')).toBe(true);
    expect(isReactPage('/eea54-other')).toBe(false);
  });
});

describe('GETS Trading route ownership', () => {
  it('renders the trading portal without consuming unrelated paths', () => {
    expect(isReactPage('/trading')).toBe(true);
    expect(isReactPage('/trading-other')).toBe(false);
  });
});
