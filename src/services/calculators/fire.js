import { MARKET_YEARS, US_INFLATION } from "@/data/marketHistory";
import { growSip } from "./sip";

const LONGEST = 60; // years ahead
const DAYS = 30;

/**
 * Every year from today: what you have, and the FIRE number that year.
 * Spending rises with inflation. `step` raises the monthly investment each
 * year, percent; `multiple` is how many years of spending count as enough.
 */
export function firePath({ currentAge, monthlyExpenses, currentSavings, monthlyInvestment, expectedReturn, inflationRate, step = 0, multiple = 25 }) {
  const sip = growSip({ monthly: monthlyInvestment, rate: expectedReturn, years: LONGEST, step }).rows;
  return Array.from({ length: LONGEST + 1 }, (_, i) => {
    const wealth = (i > 0 ? sip[i * 12 - 1].value : 0) + currentSavings * (1 + expectedReturn / 100) ** i;
    const target = monthlyExpenses * (1 + inflationRate / 100) ** i * 12 * multiple;
    return { year: i, age: currentAge + i, wealth, target, share: target > 0 ? wealth / target : 1 };
  });
}

const firstFree = (path) => path.find((p) => p.wealth >= p.target) ?? null;

/** The age at which savings first cover the FIRE number, or null if they don't within 60 years. */
export const fireAgeOf = (inputs) => firstFree(firePath(inputs))?.age ?? null;

/** Days of every month the money pays for, out of 30. */
export const freeDays = (share) => Math.max(0, Math.min(DAYS, share * DAYS));

/** Percent of the FIRE number, which only reads 100 once it is all there. */
export const freedomScore = (share) => (share >= 1 ? 100 : Math.min(99, Math.round(share * 100)));

/** When the money first pays for a week, half, three weeks and all of a month. */
export function freedomSteps(path) {
  return [7, 15, 21, DAYS].map((days) => ({ days, age: path.find((p) => p.share >= days / DAYS)?.age ?? null }));
}

/**
 * Coast FIRE for a chosen age: what would do it if invested today, and the
 * age from which this plan could stop investing (null if it never can).
 */
export function coast(inputs, years) {
  const path = firePath(inputs);
  const grow = 1 + inputs.expectedReturn / 100;
  const { target } = path[years];
  return {
    today: target / grow ** years,
    age: path.slice(0, years + 1).find((p) => p.wealth * grow ** (years - p.year) >= target * (1 - 1e-12))?.age ?? null,
  };
}

/** The monthly investment that reaches the FIRE number in `years`. */
export function monthlyForFire(inputs, years) {
  if (years < 1) return null;
  const { target } = firePath(inputs)[years];
  const fromSaved = inputs.currentSavings * (1 + inputs.expectedReturn / 100) ** years;
  const perUnit = growSip({ monthly: 1, rate: inputs.expectedReturn, years, step: inputs.step ?? 0 }).value;
  return Math.max(0, (target - fromSaved) / perUnit);
}

/**
 * The same plan started in every year since 1928, on real US share returns
 * and real US prices. `took` is the years it needed, or null if it wasn't
 * there within `within` years.
 */
export function fireInHistory({ monthlyExpenses, currentSavings, monthlyInvestment, step = 0, multiple = 25 }, within = 40) {
  const runs = [];
  for (let s = 0; s + within <= MARKET_YEARS.length; s += 1) {
    let wealth = currentSavings;
    let yearly = monthlyExpenses * 12;
    let took = wealth >= yearly * multiple ? 0 : null;
    for (let y = 0; y < within && took === null; y += 1) {
      const paid = monthlyInvestment * (1 + step / 100) ** y;
      const grow = (1 + MARKET_YEARS[s + y][1] / 100) ** (1 / 12);
      for (let m = 0; m < 12; m += 1) wealth = (wealth + paid) * grow;
      yearly *= 1 + US_INFLATION[s + y] / 100;
      if (wealth >= yearly * multiple) took = y + 1;
    }
    runs.push({ start: MARKET_YEARS[s][0], took });
  }
  const sorted = runs.map((r) => r.took ?? Infinity).sort((a, b) => a - b);
  const finite = (v) => (v === Infinity ? null : v);
  return {
    runs,
    within,
    reached: runs.filter((r) => r.took !== null).length,
    quickest: finite(sorted[0]),
    // An odd or even count, the later of the two middle ones: the careful side.
    middle: finite(sorted[Math.floor(sorted.length / 2)]),
  };
}
