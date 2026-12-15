// India's income and wealth thresholds per adult, 2022-23.
//
// Source: Bharti, Chancel, Piketty and Somanchi, "Income and Wealth
// Inequality in India, 1922-2023: The Rise of the Billionaire Raj", World
// Inequality Lab Working Paper 2024/09 (18 March 2024), Table 2 (income)
// and Table 3 (wealth). INR, current 2022 prices.
// https://wid.world/www-site/uploads/2024/03/WorldInequalityLab_WP2024_09_Income-and-Wealth-Inequality-in-India-1922-2023_Final.pdf
//
// Units are adults aged 20+, with household income and wealth split
// equally between the adults in a household ("equal-split"). Income is
// pre-tax national income, which is broader than taxable income. The
// `median` is the paper's threshold for the middle 40% (the 50th
// percentile). India has no official percentile data for income or wealth,
// so these research estimates are the standard reference.
export const INDIA_TOP = {
  YEAR: "2022–23",
  adults: 922_344_832,
  income: {
    average: 234_551,
    median: 105_413,
    top10: 290_848,
    top1: 2_073_846,
    top01: 8_220_379,
    top001: 34_606_044,
    top1Average: 5_300_549,
  },
  wealth: {
    average: 1_349_029,
    median: 431_138,
    top10: 2_198_344,
    top1: 8_160_022,
    top01: 52_617_860,
    top001: 368_680_160,
    top1Average: 54_141_525,
  },
};

export const BAND_LABEL = {
  "top0.01": "Top 0.01%",
  "top0.1": "Top 0.1%",
  top1: "Top 1%",
  top10: "Top 10%",
  middle40: "Top 50%",
  bottom50: "Bottom 50%",
};

/**
 * Where an amount sits among Indian adults for one measure ("income" or
 * "wealth"). Returns null for a non-numeric amount, or for income at or
 * below zero. `next` is the next band up and how far away it is, so the
 * check can say what it would take; null at the top band.
 */
export function indiaBand(kind, amount) {
  const t = INDIA_TOP[kind];
  if (!t || !Number.isFinite(amount) || (kind === "income" && amount <= 0)) return null;
  const steps = [
    ["top0.01", t.top001],
    ["top0.1", t.top01],
    ["top1", t.top1],
    ["top10", t.top10],
    ["middle40", t.median],
  ];
  const i = steps.findIndex(([, cutoff]) => amount >= cutoff);
  const band = i === -1 ? "bottom50" : steps[i][0];
  const nextIndex = i === -1 ? steps.length - 1 : i - 1;
  const next = nextIndex >= 0 ? { band: steps[nextIndex][0], cutoff: steps[nextIndex][1], gap: steps[nextIndex][1] - amount } : null;
  return { band, timesAverage: amount / t.average, next };
}

// "20,00,000", "₹20 lakh", "20L", "1.5 crore" and "1.5cr" all parse.
export function parseRupees(raw) {
  const s = raw.toLowerCase().replace(/[\s,₹]/g, "").replace(/rs\.?/g, "").replace(/−/g, "-");
  if (s === "" || s === "-") return null;
  const m = s.match(/^(-?\d*\.?\d+)(lakhs?|lacs?|l|crores?|cr|k)?$/);
  if (!m) return NaN;
  const mult = { l: 1e5, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, cr: 1e7, crore: 1e7, crores: 1e7, k: 1e3 }[m[2]] ?? 1;
  return Math.round(Number(m[1]) * mult);
}

// ₹20.7 lakh, ₹3.46 crore, ₹25,413: three significant figures in lakh and
// crore, matching how the guide rounds the thresholds.
export function rupeesShort(n) {
  const a = Math.abs(n);
  const sign = n < 0 ? "−" : "";
  const trim = (x) => String(Number(x.toPrecision(3)));
  if (a >= 1e7) return `${sign}₹${trim(a / 1e7)} crore`;
  if (a >= 1e5) return `${sign}₹${trim(a / 1e5)} lakh`;
  return `${sign}₹${Math.round(a).toLocaleString("en-IN")}`;
}
