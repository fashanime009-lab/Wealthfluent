import { DEFAULTS, assumptionsFor } from "../../data/calculatorDefaults.js";

const pick = (block, currency) => block[currency] ?? block.FALLBACK;

// The maths behind the "Start investing" course. Amounts come from the
// calculators' own per-currency defaults. Yearly rises and falls are round
// examples, chosen to show a point, not forecasts.

// Money needed soon: kept safe, or in shares that fall by `fallPct`.
export function neededSoon(currency, fallPct = 30) {
  const amount = pick(DEFAULTS.lumpsum.principal, currency);
  const left = amount * (1 - fallPct / 100);
  return { amount, fallPct, left, gainNeeded: (amount / left - 1) * 100 };
}

const BAD_YEAR = { shares: -30, bonds: 4 };
const GOOD_YEAR = { shares: 25, bonds: 7 };
const mix = (year, sharesPct) => (year.shares * sharesPct + year.bonds * (100 - sharesPct)) / 100;

// A fund holding `sharesPct` in shares and the rest in bonds. The names
// follow the usual split: mostly shares, mostly bonds, or a real mix.
export function fundMix(sharesPct = 50) {
  const kind = sharesPct >= 65 ? "an equity fund" : sharesPct <= 10 ? "a debt or bond fund" : "a hybrid or balanced fund";
  return { sharesPct, kind, bad: mix(BAD_YEAR, sharesPct), good: mix(GOOD_YEAR, sharesPct), BAD_YEAR, GOOD_YEAR };
}

export const INDEX_COST = 0.2;

// Two funds that earn the same before costs.
export function fundCosts(currency, activeCost = 1.5, years = 20) {
  const start = pick(DEFAULTS.lumpsum.principal, currency);
  const rate = assumptionsFor(currency).equityReturn;
  const grow = (cost) => start * Math.pow(1 + (rate - cost) / 100, years);
  const low = grow(INDEX_COST);
  const high = grow(activeCost);
  return { start, rate, years, activeCost, low, high, gap: low - high, gapPct: (1 - high / low) * 100 };
}

// The same amount invested in three months: the price starts at 100, moves
// to `middle`, then returns to 100.
export function threeMonths(currency, middle = 50) {
  const monthly = pick(DEFAULTS.sip.monthly, currency);
  const units = [100, middle, 100].reduce((sum, price) => sum + monthly / price, 0);
  const paidIn = monthly * 3;
  const worth = units * 100;
  return { monthly, middle, paidIn, worth, gain: worth - paidIn, gainPct: (worth / paidIn - 1) * 100 };
}

// Shares with a slice of gold, in a year that suits gold and one that doesn't.
export function goldSlice(goldPct = 10) {
  const blend = (shares, gold) => (shares * (100 - goldPct) + gold * goldPct) / 100;
  return { goldPct, bad: blend(-20, 15), good: blend(20, 0) };
}
