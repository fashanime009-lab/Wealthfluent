// Prints the before/after tables in AUDIT-global-percentile.md.
// Usage: node scripts/audit-global-percentile.mjs
//
// The CANDIDATE values below are published figures used only to show the
// size of the change. They are not used by the site and still need Nishit
// to confirm them.
import { loadSrc } from "./lib/load-src.mjs";

const [conv, inc, nw] = await loadSrc([
  "/src/services/calculators/globalRankConversion.js",
  "/src/services/calculators/globalIncomePercentile.js",
  "/src/services/calculators/globalWealthPercentile.js",
]);

// World Bank, 2025, last updated 2026-12-16. EUR is Germany's figure.
const CANDIDATE_PRIVATE_CONSUMPTION = { USD: 1, EUR: 0.7189, GBP: 0.7015, INR: 19.8389, JPY: 103.3366, AUD: 1.4646, CAD: 1.2605 };
const CANDIDATE_GDP = { USD: 1, EUR: 0.71, GBP: 0.6771, INR: 19.9513, JPY: 97.08, AUD: 1.3989, CAD: 1.1667 };

// Inverse of the normal curve by bisection, using the site's own income
// model as the curve, so nothing here relies on a second implementation.
const sigmaIncome = Math.log(inc.getIncomeReferenceThresholdsUSD().find((t) => t.label === "Top 10%").incomeUSD / inc.MEDIAN_INCOME_USD) / 1.2816;
const cdf = (z) => inc.calculateGlobalIncomePercentile({ income: inc.MEDIAN_INCOME_USD * Math.exp(sigmaIncome * z), currencyCode: "USD" }).percentile;
// Finer than the rounded cdf above: a direct integral of the normal density.
const phi = (z) => {
  const n = 4000, a = -9, h = (z - a) / n;
  const f = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
  let s = f(a) + f(z);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
};
const quantile = (p) => {
  let lo = -8, hi = 8;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (phi(m) < p) lo = m; else hi = m; }
  return (lo + hi) / 2;
};
if (Math.abs(phi(1) * 100 - cdf(1)) > 0.1) throw new Error("the two normal curves disagree");

// Net worth curve through both UBS points from the same 56-market sample.
const zLow = quantile(0.421), zHigh = quantile(0.985);
const sNew = Math.log(100) / (zHigh - zLow);
const mNew = Math.log(10000) - sNew * zLow;
const nwNew = (usd) => phi((Math.log(usd) - mNew) / sNew) * 100;
const r1 = (v) => Math.round(v * 10) / 10;
const pct = (v) => `${r1(v)}%`;

console.log("INCOME: earns more than ... of the world's adults");
console.table([
  ["a", 600000, "INR"], ["b", 3000000, "INR"], ["c", 50000, "USD"], ["d", 30000, "GBP"],
].map(([id, income, currencyCode]) => {
  const g = (f) => inc.calculateGlobalIncomePercentile({ income, currencyCode, pppFactors: f });
  const now = g(), a = g(CANDIDATE_PRIVATE_CONSUMPTION), b = g(CANDIDATE_GDP);
  // Same curve, but scaled to the report's own average (its bottom half
  // averages 5,100 and gets 8% of income, so the mean is 5,100 / 0.16).
  const scaled = inc.calculateGlobalIncomePercentile({ income: a.incomeUSD * (209e12 / 5.6e9 / (5100 / 0.16)), currencyCode: "USD" });
  return { id, input: `${income} ${currencyCode}`, nowUSD: Math.round(now.incomeUSD), now: pct(now.percentile), pppUSD: Math.round(a.incomeUSD), "PPP (private cons.)": pct(a.percentile), "PPP (GDP)": pct(b.percentile), "PPP + WIR average": pct(scaled.percentile) };
}));

console.log("NET WORTH: richer than ... of adults");
console.table([
  ["e", 200000, "INR"], ["f", 10000, "USD"], ["g", 100000, "USD"], ["h", 1000000, "USD"],
].map(([id, netWorth, currencyCode]) => {
  const now = nw.calculateGlobalWealthPercentile({ netWorth, currencyCode });
  const p = nwNew(now.netWorthUSD);
  return { id, input: `${netWorth} ${currencyCode}`, usd: Math.round(now.netWorthUSD), now: pct(now.percentile), nowTop: `top ${now.topPercent}%`, "UBS sample curve": pct(p), newTop: `top ${r1(100 - p)}%` };
}));

console.log("Curve check against UBS's published bands (share of adults ABOVE each amount)");
console.table([[10000, 57.9], [100000, 16.8], [1000000, 1.5]].map(([usd, ubs]) => ({
  usd, ubs, now: r1(100 - nw.calculateGlobalWealthPercentile({ netWorth: usd, currencyCode: "USD" }).percentile), "UBS sample curve": r1(100 - nwNew(usd)),
})));

console.log("Thresholds");
const rate = conv.USD_CONVERSION_RATES.INR;
console.table(inc.getIncomeReferenceThresholdsUSD().map((t) => ({
  label: t.label, "income $": Math.round(t.incomeUSD), "shown in ₹ now": Math.round(t.incomeUSD / rate), "₹ with PPP candidate": Math.round(t.incomeUSD * CANDIDATE_PRIVATE_CONSUMPTION.INR),
  "net worth $ now": nw.getReferenceThresholdsUSD().find((x) => x.label === t.label).netWorthUSD,
  "net worth $ UBS sample curve": Math.round(Math.exp(mNew + sNew * quantile({ "Top 50%": 0.5, "Top 25%": 0.75, "Top 10%": 0.9, "Top 5%": 0.95, "Top 1%": 0.99, "Top 0.1%": 0.999 }[t.label]))),
})));
console.log("World median income shown in ₹ now:", Math.round(inc.MEDIAN_INCOME_USD / rate), "| with PPP candidate:", Math.round(inc.MEDIAN_INCOME_USD * CANDIDATE_PRIVATE_CONSUMPTION.INR), "| in $:", Math.round(inc.MEDIAN_INCOME_USD));

console.log("Extremes");
const firstShowing = (f, target) => { for (let v = 1; v < 1e12; v *= 1.002) if (f(v) >= target) return Math.round(v); return null; };
console.log({
  incomeShows100PercentFrom: firstShowing((v) => inc.calculateGlobalIncomePercentile({ income: v, currencyCode: "USD" }).percentile, 100),
  netWorthShows100PercentFrom: firstShowing((v) => nw.calculateGlobalWealthPercentile({ netWorth: v, currencyCode: "USD" }).percentile, 100),
  oneDollar: nw.calculateGlobalWealthPercentile({ netWorth: 1, currencyCode: "USD" }),
  zero: nw.calculateGlobalWealthPercentile({ netWorth: 0, currencyCode: "USD" }),
});
