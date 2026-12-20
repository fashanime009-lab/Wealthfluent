// The 5-point financial check by age, as described on
// /how-am-i-doing-financially-for-my-age. Pure functions: the component
// (src/components/calculators/FinancialCheckup.jsx) only collects answers.
//
// Benchmarks (same as the guide's table):
//   1. Net worth: positive and higher than a year ago.
//   2. Retirement savings: Fidelity's 1× yearly income by 30, 3× by 40,
//      6× by 50, 8× by 60, 10× by 67 (we count 90% of the target as on pace,
//      matching the guide's "at or near").
//   3. Savings rate: at least 15% of income.
//   4. Emergency fund: at least 3 months of essential expenses.
//   5. No high-interest debt.

// [age, multiple of yearly income]; straight lines between the points.
const RETIREMENT_PATH = [
  [25, 0],
  [30, 1],
  [40, 3],
  [50, 6],
  [60, 8],
  [67, 10],
];

export const SAVINGS_RATE_TARGET = 0.15;
export const EMERGENCY_MONTHS_TARGET = 3;
const ON_PACE = 0.9;

/** Fidelity's retirement-savings multiple of yearly income for an age. */
export function retirementMultiple(age) {
  if (age <= RETIREMENT_PATH[0][0]) return 0;
  for (let i = 1; i < RETIREMENT_PATH.length; i += 1) {
    const [a1, m1] = RETIREMENT_PATH[i];
    if (age <= a1) {
      const [a0, m0] = RETIREMENT_PATH[i - 1];
      return m0 + ((m1 - m0) * (age - a0)) / (a1 - a0);
    }
  }
  return RETIREMENT_PATH[RETIREMENT_PATH.length - 1][1];
}

// The order to fix things in: each one protects the next.
export const FIX_ORDER = ["debt", "emergency", "savings", "retirement", "networth"];

/**
 * answers: { age, income (monthly take-home), networth ("up" | "same" |
 * "down" | "unsure"), retirement (amount saved), saving (per month),
 * expenses (essential, per month), emergency (cash set aside), debt ("no" |
 * "yes") }.
 *
 * Returns { score, verdict, checks: { networth, retirement, savings,
 * emergency, debt }, fixFirst } where each check is { pass, ...numbers }.
 */
export function scoreCheckup(a) {
  const yearlyIncome = a.income * 12;

  const multiple = retirementMultiple(a.age);
  const retirementHave = yearlyIncome > 0 ? a.retirement / yearlyIncome : 0;
  const retirementTarget = multiple * yearlyIncome;

  const rate = a.income > 0 ? a.saving / a.income : 0;
  const months = a.expenses > 0 ? a.emergency / a.expenses : a.emergency > 0 ? Infinity : 0;

  const checks = {
    networth: { pass: a.networth === "up", answer: a.networth },
    retirement: {
      pass: multiple === 0 || a.retirement >= retirementTarget * ON_PACE,
      have: retirementHave,
      target: multiple,
      gap: Math.max(0, retirementTarget - a.retirement),
    },
    savings: {
      pass: rate >= SAVINGS_RATE_TARGET,
      rate,
      gap: Math.max(0, SAVINGS_RATE_TARGET * a.income - a.saving),
    },
    emergency: {
      pass: months >= EMERGENCY_MONTHS_TARGET,
      months,
      gap: Math.max(0, EMERGENCY_MONTHS_TARGET * a.expenses - a.emergency),
    },
    debt: { pass: a.debt === "no" },
  };

  const score = Object.values(checks).filter((c) => c.pass).length;
  const verdict = score >= 4 ? "ahead" : score >= 2 ? "on-track" : "plan";
  const fixFirst = FIX_ORDER.find((k) => !checks[k].pass) || null;
  return { score, verdict, checks, fixFirst };
}

/**
 * "6,00,000", "600000", "6 lakh", "6L", "1.2 crore", "45k", "1.5m" → number.
 * Empty → null; anything else → NaN.
 */
export function parseAmount(raw) {
  const s = String(raw).trim().toLowerCase().replace(/[\s,₹$£€]/g, "");
  if (s === "") return null;
  const m = s.match(/^(\d+(?:\.\d+)?)(k|l|lakh|lakhs|lac|cr|crore|crores|m|mn)?$/);
  if (!m) return NaN;
  const unit = { k: 1e3, l: 1e5, lakh: 1e5, lakhs: 1e5, lac: 1e5, cr: 1e7, crore: 1e7, crores: 1e7, m: 1e6, mn: 1e6 }[m[2]] || 1;
  return Number(m[1]) * unit;
}
