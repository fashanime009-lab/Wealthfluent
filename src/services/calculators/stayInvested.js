import { DEFAULTS, assumptionsFor } from "../../data/calculatorDefaults.js";

const pick = (block, currency) => block[currency] ?? block.FALLBACK;
const startFor = (currency) => pick(DEFAULTS.lumpsum.principal, currency);

// The maths behind the "Stay invested" course. Rises and falls are round
// examples, chosen to show a point, not forecasts.

// Money split equally between companies; one fails and the rest gain 8%.
export const OTHERS_GAIN = 8;
export function oneFails(currency, companies = 20) {
  const start = startFor(currency);
  const end = ((start * (companies - 1)) / companies) * (1 + OTHERS_GAIN / 100);
  return { start, companies, end, changePct: (end / start - 1) * 100 };
}

// The market falls 30% and later returns to where it began. One person
// holds on; the other sells at the bottom and buys back after a rise.
export const FALL = 30;
export function sellAndWait(currency, risePct = 20) {
  const start = startFor(currency);
  const sold = start * (1 - FALL / 100);
  return { start, sold, risePct, end: (sold * 100) / ((100 - FALL) * (1 + risePct / 100)) };
}

// 60% shares and 40% bonds; shares move, bonds stand still.
export const TARGET = 60;
export function drift(currency, sharesMove = 100) {
  const start = startFor(currency);
  const shares = start * (TARGET / 100) * (1 + sharesMove / 100);
  const bonds = start * (1 - TARGET / 100);
  const total = shares + bonds;
  return { start, sharesMove, shares, bonds, sharesPct: (shares / total) * 100, bondsPct: (bonds / total) * 100, toMove: shares - (total * TARGET) / 100 };
}

const SAFE_RATE = { INR: 6, USD: 3.5, GBP: 3.5, EUR: 2, JPY: 0.5, AUD: 3.5, CAD: 3, FALLBACK: 3 };

// Shares that fall 30% in the first year and then grow at the usual assumed
// rate, against savings that grow slowly and never fall.
export function fallThenGrow(currency, years = 2) {
  const start = startFor(currency);
  const rate = assumptionsFor(currency).equityReturn;
  const safeRate = pick(SAFE_RATE, currency);
  const at = (n) => ({ shares: start * (1 - FALL / 100) * Math.pow(1 + rate / 100, n - 1), safe: start * Math.pow(1 + safeRate / 100, n) });
  let catchUp = 1;
  while (catchUp < 60 && at(catchUp).shares < at(catchUp).safe) catchUp++;
  return { start, rate, safeRate, years, ...at(years), catchUp };
}
