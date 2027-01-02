// Every number in content/blog/when-is-half-your-home-loan-paid-off.md is
// worked out again here, so the article can't drift from the maths.
//   node --test scripts/test-half-loan.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inYears, payDown } from "../src/services/calculators/halfLoan.js";
import { repay } from "../src/services/calculators/loan.js";

const post = readFileSync(new URL("../content/blog/when-is-half-your-home-loan-paid-off.md", import.meta.url), "utf-8");
const short = (m) => `${Math.floor(m / 12)}y ${m % 12}m`;
const row = (...cells) => assert.ok(post.includes(`| ${cells.join(" | ")} |`), `missing row: ${cells.join(" | ")}`);
const base = payDown({ rate: 8.5, years: 20 });

test("the half month matches the closed formula", () => {
  for (const rate of [3, 6, 8.5, 12]) {
    for (const years of [10, 15, 20, 30]) {
      const r = rate / 1200;
      const exact = Math.log((1 + (1 + r) ** (years * 12)) / 2) / Math.log(1 + r);
      assert.equal(payDown({ rate, years }).half, Math.ceil(exact - 1e-9));
    }
  }
  assert.equal(payDown({ rate: 0, years: 20 }).half, 120);
});

test("it agrees with the EMI calculator", () => {
  const loan = repay({ loan: 5_000_000, rate: 8.5, years: 20 });
  assert.ok(Math.abs(loan.interest / 5_000_000 - base.interest) < 1e-4);
  const extra = repay({ loan: 5_000_000, rate: 8.5, years: 20, yearly: loan.total / 240 });
  assert.equal(extra.months, payDown({ rate: 8.5, years: 20, yearlyEmis: 1 }).months);
});

test("main table", () => {
  for (const rate of [4, 5, 6, 7, 8, 8.5, 9, 10, 11, 12]) {
    row(`${rate}%`, ...[10, 15, 20, 25, 30].map((years) => short(payDown({ rate, years }).half)));
  }
});

test("balance table", () => {
  for (const y of [1, 3, 5, 7, 10, 14, 17]) row(`Year ${y}`, `${Math.round(base.left[y * 12] * 100)}%`, `${Math.round((1 - base.left[y * 12]) * 100)}%`);
});

test("one extra EMI a year", () => {
  for (const years of [15, 20, 25, 30]) {
    const a = payDown({ rate: 8.5, years });
    const b = payDown({ rate: 8.5, years, yearlyEmis: 1 });
    row(`${years} years`, short(a.half), short(b.half), short(b.months));
  }
  const twentyFive = payDown({ rate: 8.5, years: 25, yearlyEmis: 1 });
  assert.equal(twentyFive.months, 240);
  assert.ok(Math.abs(twentyFive.interest - base.interest) < 0.005);
});

test("a rate rise with the same EMI", () => {
  for (const points of [0.5, 1, 1.5, 2]) {
    const up = payDown({ rate: 8.5, years: 20, rise: { after: 24, points } });
    row(`+${points.toFixed(1)}`, short(up.half), short(up.months));
  }
  assert.equal(payDown({ rate: 8.5, years: 20, rise: { after: 24, points: 2.5 } }).months, null);
});

test("sentences", () => {
  assert.equal(inYears(base.half), "13 years 10 months");
  assert.equal((base.emi * base.half).toFixed(2), "1.44");
  assert.equal(Math.round((1 - (0.5 / (base.emi * base.half))) * 100), 65);
  // 1 paid early cancels (1 + r)^(months left) from the end of the loan.
  const cancels = (y) => ((1 + 8.5 / 1200) ** (240 - 12 * y)).toFixed(1);
  assert.deepEqual([1, 5, 10, 15].map(cancels), ["5.0", "3.6", "2.3", "1.5"]);
});
