// "Where do you stand?" — one answer built from the site's existing
// comparison tools, so the numbers always match their own pages:
//   - global net worth rank   → globalWealthPercentile.js (/net-worth-percentile)
//   - global income rank      → globalIncomePercentile.js (/income-percentile)
//   - financial age           → wealthAge.js (/wealth-age-calculator)
//   - three checks for your age, using the same rules of thumb as
//     /how-am-i-doing-financially-for-my-age (15% savings rate, 3–6 months
//     of spending set aside, and net worth of 1× income by 30, 3× by 40,
//     6× by 50, 8× by 60, 10× by 67 — the guide's retirement-savings rule
//     of thumb, applied to savings minus debts).
import { calculateGlobalWealthPercentile } from "./globalWealthPercentile";
import { calculateGlobalIncomePercentile } from "./globalIncomePercentile";
import { calculateWealthAge } from "./wealthAge";

export const SAVINGS_RATE_GOAL = 15;
export const CUSHION_MONTHS_GOAL = 3;

// Net worth as a multiple of yearly income, by age. Between milestones the
// target rises in a straight line; before 30 it starts from 0 at 22, the
// typical age of a first full-time salary.
const PACE_MILESTONES = [
  [22, 0],
  [30, 1],
  [40, 3],
  [50, 6],
  [60, 8],
  [67, 10],
];

export function savingsMultipleTargetForAge(age) {
  if (age <= PACE_MILESTONES[0][0]) return 0;
  for (let i = 1; i < PACE_MILESTONES.length; i++) {
    const [a1, m1] = PACE_MILESTONES[i];
    if (age <= a1) {
      const [a0, m0] = PACE_MILESTONES[i - 1];
      return m0 + ((age - a0) / (a1 - a0)) * (m1 - m0);
    }
  }
  return PACE_MILESTONES[PACE_MILESTONES.length - 1][1];
}

export function calculateWhereDoIStand({ age, monthlyIncome, monthlySavings, investments, debt, currencyCode }) {
  const income = Math.max(0, Number(monthlyIncome) || 0);
  const saving = Math.max(0, Number(monthlySavings) || 0);
  const savings = Math.max(0, Number(investments) || 0);
  const owed = Math.max(0, Number(debt) || 0);
  const years = Number(age) || 0;

  // What's left after saving is what gets spent.
  const monthlySpending = Math.max(0, income - saving);
  const netWorth = savings - owed;

  const wealthRank = calculateGlobalWealthPercentile({ netWorth, currencyCode });
  const incomeRank = calculateGlobalIncomePercentile({ income: income * 12, currencyCode });
  const wealthAge = calculateWealthAge({
    age: years,
    monthlyIncome: income,
    monthlySavings: saving,
    investments: savings,
    debt: owed,
    monthlyExpenses: monthlySpending,
  });

  const checks = [];

  if (income > 0) {
    const rate = (saving / income) * 100;
    checks.push({
      key: "savingsRate",
      pass: rate >= SAVINGS_RATE_GOAL,
      value: rate,
      goal: SAVINGS_RATE_GOAL,
    });
  }

  if (monthlySpending > 0) {
    const months = savings / monthlySpending;
    checks.push({
      key: "cushion",
      pass: months >= CUSHION_MONTHS_GOAL,
      value: months,
      goal: CUSHION_MONTHS_GOAL,
    });
  }

  const target = savingsMultipleTargetForAge(years);
  if (income > 0 && target > 0) {
    // Net worth, not savings alone: someone with big debts isn't "on
    // pace" just because they also hold some savings.
    const multiple = netWorth / (income * 12);
    checks.push({
      key: "pace",
      pass: multiple >= target,
      value: multiple,
      goal: target,
    });
  }

  return {
    netWorth,
    monthlySpending,
    wealthRank,
    incomeRank,
    wealthAge: wealthAge.wealthAge,
    yearsAhead: years - wealthAge.wealthAge,
    checks,
    checksPassed: checks.filter((c) => c.pass).length,
  };
}
