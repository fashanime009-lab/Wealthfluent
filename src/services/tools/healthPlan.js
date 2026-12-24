// The health checkup's working-out: where the score is heading, what to do
// next, and what each change would be worth. All of it runs through the same
// score the rest of the site shows.
import { computeFinancialHealth, healthLevel } from "../../engine/financialProfile.js";
import { addMonths, monthName } from "./months.js";
import { monthlyReminder, toCsv } from "./planFiles.js";

export const FUND_MONTHS = 6;
export const CHECK_EVERY = 3; // months between checkups
const MAX_MONTHS = 60;

export const EMPTY = {
  monthlyIncome: 0,
  monthlyExpenses: 0,
  monthlyDebtPayments: 0,
  totalAssets: 0,
  totalLiabilities: 0,
  emergencyFundAmount: 0,
};

export const isReady = (profile) => profile.monthlyIncome > 0 && profile.monthlyExpenses > 0;

/**
 * The next five years if nothing changes: what's left each month fills the
 * emergency fund to six months, then adds to savings. A shortfall drains the
 * fund first, then the rest, then becomes debt. Growth, interest and loans
 * being paid down are left out, so it's a floor rather than a promise.
 *
 * Returns [{ ...profile }], where [0] is today. It stops once the score does.
 */
export function forecast(profile) {
  const left = profile.monthlyIncome - profile.monthlyExpenses;
  const full = profile.monthlyExpenses * FUND_MONTHS;
  const list = [profile];
  while (list.length <= MAX_MONTHS) {
    const p = { ...list[list.length - 1] };
    if (left >= 0) {
      p.emergencyFundAmount += Math.min(left, Math.max(0, full - p.emergencyFundAmount));
      p.totalAssets += left;
    } else {
      p.emergencyFundAmount = Math.max(0, p.emergencyFundAmount + left);
      p.totalAssets += left;
      if (p.totalAssets < 0) {
        p.totalLiabilities -= p.totalAssets;
        p.totalAssets = 0;
      }
    }
    list.push(p);
  }
  const totals = list.map((p) => computeFinancialHealth(p).breakdown.reduce((sum, b) => sum + b.exact, 0));
  let last = MAX_MONTHS;
  while (last > 0 && Math.abs(totals[last] - totals[last - 1]) < 1e-9) last -= 1;
  return list.slice(0, last + 1);
}

/** The month (1 is next month) the score first reaches a better level, or null. */
export function nextLevel(months) {
  const scores = months.map((p) => computeFinancialHealth(p).score);
  const now = healthLevel(scores[0]);
  const at = scores.findIndex((s) => healthLevel(s).threshold > now.threshold);
  return at === -1 ? null : { at, level: healthLevel(scores[at]) };
}

/** Months until a shortfall has used up the emergency fund; null if there's none. */
export function fundLasts(profile) {
  const short = profile.monthlyExpenses - profile.monthlyIncome;
  return short > 0 ? Math.floor(profile.emergencyFundAmount / short) : null;
}

const upTo = (v, step) => Math.ceil(v / step - 1e-9) * step;
const downTo = (v, step) => Math.floor(v / step + 1e-9) * step;

// The changes that bring each part to full marks, as edits to the profile.
export function fullMarks(profile, step) {
  const { monthlyIncome: income, monthlyExpenses: spend, monthlyDebtPayments: pay, emergencyFundAmount: fund } = profile;
  const health = computeFinancialHealth(profile);
  const changes = {};
  const spendTarget = Math.max(0, downTo(income * 0.8, step));
  if (spend > spendTarget) changes.savings = { less: spend - spendTarget, patch: { monthlyExpenses: spendTarget } };
  const fundTarget = upTo(spend * FUND_MONTHS, step);
  if (fund < spend * FUND_MONTHS) {
    changes.emergency = { more: fundTarget - fund, target: fundTarget, patch: { emergencyFundAmount: fundTarget, totalAssets: profile.totalAssets + fundTarget - fund } };
  }
  if (health.usesPayments && health.debtToIncome > 20) {
    const target = Math.max(0, downTo(income * 0.2, step));
    changes.debt = { target, patch: { monthlyDebtPayments: target, monthlyExpenses: Math.max(0, spend - (pay - target)) } };
  }
  if (health.netWorth < income * 36) changes.netWorth = { target: income * 36, more: income * 36 - health.netWorth };
  return changes;
}

/**
 * The one thing to do next. Not simply the lowest part: an empty emergency
 * fund or a monthly shortfall comes before building wealth.
 */
export function nextStep(profile) {
  const health = computeFinancialHealth(profile);
  if (health.monthlySavings < 0) return "shortfall";
  if (health.emergencyMonths < 1) return "firstMonth";
  if (health.usesPayments ? health.debtToIncome > 36 : health.debtToIncome > 50) return "debt";
  if (health.emergencyMonths < FUND_MONTHS) return "fund";
  if (health.savingsRate < 20) return "savings";
  if (health.debtToIncome > 20) return "debt";
  return "wealth";
}

export function checkupsCsv(checkups) {
  return toCsv([
    ["Month", "Score", "Savings rate", "Emergency fund", "Debt-to-income", "Net worth", "Income a month", "Spending a month", "Loan payments a month", "Emergency fund amount", "Everything owned", "Everything owed"],
    ...checkups.map((c) => {
      const h = computeFinancialHealth(c);
      return [monthName(c.month, "short"), h.score, ...h.breakdown.map((b) => b.score), c.monthlyIncome, c.monthlyExpenses, c.monthlyDebtPayments, c.emergencyFundAmount, c.totalAssets, c.totalLiabilities];
    }),
  ]);
}

export function checkupCalendar(month, now) {
  return monthlyReminder({
    month: addMonths(month, CHECK_EVERY),
    day: 1,
    count: 8,
    every: CHECK_EVERY,
    title: "Financial health checkup",
    text: "Update your numbers and see how your score has moved. Your last checkups are saved in the browser you used.",
    path: "/financial-health-checkup",
    now,
  });
}
