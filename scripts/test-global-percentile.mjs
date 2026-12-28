// Tests for the world rank maths (see AUDIT-global-percentile.md).
// Usage: npm run test:percentile
//
// Two kinds are pending on purpose:
//   - "skip": needs the PPP factors Nishit has to confirm.
//   - "todo": the net worth curve decision (UBS's 1.5% of adults).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadSrc } from "./lib/load-src.mjs";

const [conversion, incomeModel, wealthModel, home] = await loadSrc([
  "/src/services/calculators/globalRankConversion.js",
  "/src/services/calculators/globalIncomePercentile.js",
  "/src/services/calculators/globalWealthPercentile.js",
  "/src/services/calculators/whereDoIStand.js",
]);
const { USD_CONVERSION_RATES, PPP_LOCAL_PER_INTL_DOLLAR, isPppReady, incomeIntlDollarsPerUnit, wealthUsdPerUnit } = conversion;
const { calculateGlobalIncomePercentile, MEDIAN_INCOME_USD } = incomeModel;
const { calculateGlobalWealthPercentile } = wealthModel;

const CURRENCIES = Object.keys(USD_CONVERSION_RATES);
const ready = isPppReady();
const pending = ready ? false : "PENDING: PPP factors need Nishit to confirm";

const INCOME_CASES = [
  { id: "a", income: 600000, currencyCode: "INR", atMarketRate: 28.4 },
  { id: "b", income: 3000000, currencyCode: "INR", atMarketRate: 71.7 },
  { id: "c", income: 50000, currencyCode: "USD", atMarketRate: 81.9 },
  { id: "d", income: 30000, currencyCode: "GBP", atMarketRate: 77.5 },
];
const WEALTH_CASES = [
  { id: "e", netWorth: 200000, currencyCode: "INR" },
  { id: "f", netWorth: 10000, currencyCode: "USD" },
  { id: "g", netWorth: 100000, currencyCode: "USD" },
  { id: "h", netWorth: 1000000, currencyCode: "USD" },
];

// Made-up round factors, only to test the arithmetic. Not real data.
const MADE_UP = { USD: 1, EUR: 0.5, GBP: 0.5, INR: 20, JPY: 100, AUD: 2, CAD: 2 };

for (const c of INCOME_CASES) {
  test(`income ${c.id}: unchanged while the PPP factors are unconfirmed`, { skip: ready && "PPP is live" }, () => {
    assert.equal(calculateGlobalIncomePercentile(c).percentile, c.atMarketRate);
  });
  test(`income ${c.id}: ranked in PPP dollars`, { skip: pending }, () => {
    const intl = c.income / PPP_LOCAL_PER_INTL_DOLLAR[c.currencyCode];
    const same = calculateGlobalIncomePercentile({ income: intl, currencyCode: "USD" });
    assert.equal(calculateGlobalIncomePercentile(c).percentile, same.percentile);
  });
}

for (const c of WEALTH_CASES) {
  test(`net worth ${c.id}: converted at the market rate`, () => {
    const r = calculateGlobalWealthPercentile(c);
    assert.equal(r.netWorthUSD, c.netWorth * USD_CONVERSION_RATES[c.currencyCode]);
  });
}

test("net worth h: $1,000,000 is about the top 1.5% (UBS)", { todo: "curve decision, see the audit report" }, () => {
  const { topPercent } = calculateGlobalWealthPercentile(WEALTH_CASES[3]);
  assert.ok(Math.abs(topPercent - 1.5) <= 0.1, `top ${topPercent}%`);
});

test("income uses the PPP factor once every factor is set", () => {
  assert.equal(incomeIntlDollarsPerUnit("INR", MADE_UP), 1 / 20);
  const inr = calculateGlobalIncomePercentile({ income: 1000000, currencyCode: "INR", pppFactors: MADE_UP });
  const usd = calculateGlobalIncomePercentile({ income: 50000, currencyCode: "USD", pppFactors: MADE_UP });
  assert.equal(inr.percentile, usd.percentile);
});

test("one missing factor keeps every currency on the old method", () => {
  const partial = { ...MADE_UP, CAD: null };
  for (const c of CURRENCIES) assert.equal(incomeIntlDollarsPerUnit(c, partial), wealthUsdPerUnit(c));
});

test("USD is never changed by PPP", () => {
  assert.equal(incomeIntlDollarsPerUnit("USD", MADE_UP), 1);
  assert.equal(incomeIntlDollarsPerUnit("USD"), 1);
});

test("the home page gives the same ranks as the full pages", () => {
  for (const currencyCode of CURRENCIES) {
    for (const monthlyIncome of [100, 5000, 50000, 900000]) {
      const r = home.calculateWhereDoIStand({
        age: 30, monthlyIncome, monthlySavings: 0, investments: monthlyIncome * 7, debt: 0, currencyCode,
      });
      assert.deepEqual(r.incomeRank, calculateGlobalIncomePercentile({ income: monthlyIncome * 12, currencyCode }));
      assert.deepEqual(r.wealthRank, calculateGlobalWealthPercentile({ netWorth: monthlyIncome * 7, currencyCode }));
    }
  }
});

test("ranks only ever rise with the amount, with no jumps", () => {
  for (const f of [
    (v) => calculateGlobalIncomePercentile({ income: v, currencyCode: "USD" }).percentile,
    (v) => calculateGlobalWealthPercentile({ netWorth: v, currencyCode: "USD" }).percentile,
  ]) {
    let last = f(1);
    for (let v = 1; v < 1e9; v *= 1.01) {
      const p = f(v);
      assert.ok(p >= last && p - last < 0.5, `at ${v}: ${last} then ${p}`);
      last = p;
    }
  }
});

test("the median is the 50th percentile", () => {
  assert.equal(calculateGlobalIncomePercentile({ income: MEDIAN_INCOME_USD, currencyCode: "USD" }).percentile, 50);
});

test("page copy no longer says 'not a PPP conversion' once PPP is live", { skip: pending }, () => {
  const page = readFileSync(new URL("../src/pages/IncomePercentilePage.jsx", import.meta.url), "utf8");
  assert.doesNotMatch(page, /not a PPP conversion|not a true purchasing-power adjustment/);
});
