import { MARKET_YEARS, US_INFLATION } from "@/data/marketHistory";

/** One amount left alone, compounding monthly: the value now and at the end of each year. */
export function growLump({ amount, rate, years }) {
  const yearly = (1 + rate / 1200) ** 12;
  const rows = Array.from({ length: years + 1 }, (_, year) => ({ year, value: amount * yearly ** year }));
  return { rows, value: rows[years].value };
}

/** Months for the money to double at this return, or null if it never does. */
export const monthsToDouble = (rate) => (rate > 0 ? Math.log(2) / Math.log(1 + rate / 1200) : null);

/**
 * The same amount put into US shares at the start of every year since 1928.
 * `real` is what the result would buy at the prices of the day it went in.
 */
export function lumpInHistory({ amount, years }) {
  const runs = [];
  for (let s = 0; s + years <= MARKET_YEARS.length; s += 1) {
    let value = amount;
    let prices = 1;
    for (let y = s; y < s + years; y += 1) {
      value *= 1 + MARKET_YEARS[y][1] / 100;
      prices *= 1 + US_INFLATION[y] / 100;
    }
    runs.push({ start: MARKET_YEARS[s][0], end: MARKET_YEARS[s + years - 1][0], invested: amount, value, real: value / prices });
  }
  const sorted = runs.map((r) => r.value).sort((a, b) => a - b);
  const mid = sorted.length / 2;
  const middle = sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2;
  return { runs, worst: sorted[0], middle, best: sorted.at(-1) };
}

/**
 * All at once, or in equal parts at the start of each month for `months`
 * months while the rest waits in US Treasury bills. Both are fully in shares
 * after that, so whoever is ahead then stays ahead by the same percent.
 * `now` and `spread` are the values once the last month is over.
 */
export function nowOrSpread({ amount, months }) {
  const years = Math.ceil(months / 12);
  const part = amount / months;
  const runs = [];
  for (let s = 0; s + years <= MARKET_YEARS.length; s += 1) {
    let now = amount;
    let waiting = amount;
    let shares = 0;
    for (let m = 0; m < months; m += 1) {
      const [, stock, , , cash] = MARKET_YEARS[s + Math.floor(m / 12)];
      const grow = (1 + stock / 100) ** (1 / 12);
      // The last part takes whatever is left, interest included.
      const move = m === months - 1 ? waiting : part;
      waiting = (waiting - move) * (1 + cash / 100) ** (1 / 12);
      shares = (shares + move) * grow;
      now *= grow;
    }
    runs.push({ start: MARKET_YEARS[s][0], now, spread: shares, gap: now / shares - 1 });
  }
  const ahead = runs.filter((r) => r.gap > 0);
  const behind = runs.filter((r) => r.gap <= 0);
  const average = (list) => (list.length ? list.reduce((t, r) => t + r.gap, 0) / list.length : 0);
  return { runs, ahead: ahead.length, gainWhenAhead: average(ahead), lossWhenBehind: average(behind) };
}

// Blocks to draw: each is one copy of the amount, or 10, 100, 1,000... once
// there would be too many to see.
export function copies(times, most = 100) {
  let each = 1;
  while (times / each > most) each *= 10;
  return { each, blocks: times / each };
}
