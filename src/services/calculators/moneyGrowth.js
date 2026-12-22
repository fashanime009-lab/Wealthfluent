import { sipFutureValue } from "../../utils/projections.js";
import { assumptionsFor, DEFAULTS } from "../../data/calculatorDefaults.js";

const pick = (block, currency) => block[currency] ?? block.FALLBACK;

// The maths behind the "How money grows" course. Rates come from the same
// per-currency assumptions the calculators use, so a lesson and the
// calculator it links to never disagree.
export const grow = (amount, rate, years) => amount * Math.pow(1 + rate / 100, years);
export const cagr = (start, end, years) => (Math.pow(end / start, 1 / years) - 1) * 100;

export function compounding(currency, years = 30) {
  const monthly = pick(DEFAULTS.sip.monthly, currency);
  const rate = assumptionsFor(currency).equityReturn;
  const total = sipFutureValue(monthly, years, rate);
  const paidIn = monthly * 12 * years;
  return { monthly, rate, years, total, paidIn, growth: total - paidIn };
}

// A sum now, or 1.5x that sum in five years.
export function nowOrLater(currency, rate = 7) {
  const now = pick(DEFAULTS.lumpsum.principal, currency);
  const later = now * 1.5;
  return { now, later, years: 5, rate, nowGrown: grow(now, rate, 5), breakEven: cagr(1, 1.5, 5) };
}

const GROCERIES = { INR: 10000, USD: 600, GBP: 400, EUR: 500, JPY: 60000, AUD: 900, CAD: 800, FALLBACK: 500 };

export function risingPrices(currency, years = 20) {
  const today = pick(GROCERIES, currency);
  const rate = assumptionsFor(currency).inflation;
  const future = grow(today, rate, years);
  // What today's sum would buy after `years`, in today's prices.
  return { today, rate, years, future, buys: (today * today) / future };
}

// Fund A: 1.8x in 5 years. Fund B: 2.2x in a number of years you choose.
export function twoFunds(currency, yearsB = 8) {
  const start = pick(DEFAULTS.lumpsum.principal, currency);
  const endA = start * 1.8;
  const endB = start * 2.2;
  return { start, endA, endB, yearsA: 5, yearsB, cagrA: cagr(start, endA, 5), cagrB: cagr(start, endB, yearsB) };
}
