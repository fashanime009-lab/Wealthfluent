import { MARKET_YEARS, US_INFLATION } from "@/data/marketHistory";

const growth = (rate, years) => (1 + rate / 100) ** years;

/** What something costing `amount` today costs in `years`. */
export const costIn = ({ amount, rate, years }) => amount * growth(rate, years);

/** What `amount` of cash buys in `years`, in today's prices. */
export const buysIn = ({ amount, rate, years }) => amount / growth(rate, years);

/** Years for prices to double, or null if they aren't rising. */
export const yearsToDouble = (rate) => (rate > 0 ? Math.log(2) / Math.log(1 + rate / 100) : null);

/** Every year from today: { year, cost, buys }. */
export const priceRows = ({ amount, rate, years }) =>
  Array.from({ length: years + 1 }, (_, year) => ({ year, cost: costIn({ amount, rate, years: year }), buys: buysIn({ amount, rate, years: year }) }));

/**
 * The same number of years in real US prices, once for every start year since
 * 1928: { start, end, times }, where `times` is how much prices rose.
 */
export function pricesInHistory(years) {
  const runs = [];
  for (let s = 0; s + years <= US_INFLATION.length; s += 1) {
    const times = US_INFLATION.slice(s, s + years).reduce((t, rate) => t * (1 + rate / 100), 1);
    runs.push({ start: MARKET_YEARS[s][0], end: MARKET_YEARS[s + years - 1][0], times });
  }
  const sorted = runs.map((r) => r.times).sort((a, b) => a - b);
  const mid = sorted.length / 2;
  return { runs, least: sorted[0], middle: sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2, most: sorted.at(-1) };
}

/** The yearly rate that multiplies prices by `times` over `years`. */
export const rateFor = (times, years) => (times > 0 && years > 0 ? (times ** (1 / years) - 1) * 100 : 0);

/** Money left to earn `earns` a year: what it becomes, and what that buys in today's prices. */
export function keepsUp({ amount, rate, years, earns }) {
  const money = amount * growth(earns, years);
  return { money, buys: money / growth(rate, years) };
}

/**
 * One household's own inflation. rows: [{ amount, rate }], a part of its
 * spending and how fast that part's price rises. The parts that rise fastest
 * become more of the total, so the rate is over the whole period.
 */
export function ownInflation(rows, years) {
  const now = rows.reduce((sum, r) => sum + r.amount, 0);
  const then = rows.reduce((sum, r) => sum + r.amount * growth(r.rate, years), 0);
  return { now, then, rate: now > 0 ? rateFor(then / now, years) : 0 };
}
