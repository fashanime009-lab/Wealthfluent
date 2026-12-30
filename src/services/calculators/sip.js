import { MARKET_YEARS } from "@/data/marketHistory";

// What goes in each month of a given year (0 is the first), if the SIP is
// raised by `step` percent every year.
const monthlyIn = (monthly, step, year) => monthly * (1 + step / 100) ** year;

/**
 * A SIP at a steady return, paid at the start of every month. `amounts`, if
 * given, is the monthly amount in each year, instead of `monthly` and `step`.
 * Each row is the end of a month: { month, paid, invested, value }.
 */
export function growSip({ monthly, rate, years, step = 0, amounts = null }) {
  const r = rate / 12 / 100;
  const rows = [];
  let invested = 0;
  let value = 0;
  for (let m = 0; m < years * 12; m += 1) {
    const paid = amounts ? amounts[Math.floor(m / 12)] : monthlyIn(monthly, step, Math.floor(m / 12));
    invested += paid;
    value = (value + paid) * (1 + r);
    rows.push({ month: m + 1, paid, invested, value });
  }
  return { rows, invested, value };
}

/** The last month of each year. */
export const sipYears = (rows) => rows.filter((r) => r.month % 12 === 0).map((r) => ({ ...r, year: r.month / 12 }));

/**
 * The same SIP put through real US share returns, once for every year it could
 * have started in. Only yearly returns are known, so each is spread evenly
 * over its months. `start` is money already there on day one.
 */
export function sipInHistory({ monthly, years, step = 0, amounts = null, start = 0 }) {
  const runs = [];
  for (let s = 0; s + years <= MARKET_YEARS.length; s += 1) {
    let invested = start;
    let value = start;
    for (let y = 0; y < years; y += 1) {
      const paid = amounts ? amounts[y] : monthlyIn(monthly, step, y);
      const r = (1 + MARKET_YEARS[s + y][1] / 100) ** (1 / 12);
      for (let m = 0; m < 12; m += 1) value = (value + paid) * r;
      invested += paid * 12;
    }
    runs.push({ start: MARKET_YEARS[s][0], end: MARKET_YEARS[s + years - 1][0], invested, value });
  }
  const sorted = runs.map((r) => r.value).sort((a, b) => a - b);
  const mid = sorted.length / 2;
  const middle = sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2;
  return { runs, worst: sorted[0], middle, best: sorted[sorted.length - 1] };
}

// The largest of 1, 2, 2.5 or 5 times a power of ten that isn't above `value`.
function roundDown(value) {
  const ten = 10 ** Math.floor(Math.log10(value));
  return [5, 2.5, 2, 1].find((k) => k * ten <= value * (1 + 1e-9)) * ten;
}

/** How long each equal, round slice of the final amount takes to arrive. */
export function milestones(rows) {
  const last = rows[rows.length - 1];
  if (!last || last.value < 40) return null;
  const size = roundDown(last.value / 4);
  const steps = [];
  let before = 0;
  for (const r of rows) {
    if (r.value + 1e-6 >= size * (steps.length + 1)) {
      steps.push({ total: size * (steps.length + 1), at: r.month, took: r.month - before });
      before = r.month;
    }
  }
  return { size, steps };
}
