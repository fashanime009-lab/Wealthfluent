// What the other tools can take from the visitor's saved budget, and the one
// thing they can send back: a new monthly investment.
import { getFinancialProfile } from "../../engine/financialProfile.js";
import { MAX_ITEMS, loadPlan, monthly, savePlan, sumUp } from "./budgetPlan.js";
import { thisMonth } from "./months.js";

const LOAN = /\b(loans?|emis?|mortgage|debts?|credit cards?)\b/i;
const RENT = /\brent\b/i;
const INVESTING = /\b(invest\w*|sips?|mutual funds?|index funds?|etfs?|stocks?|shares|equity)\b/i;

const isInvesting = (i) => i.kind === "save" && INVESTING.test(i.name) && !LOAN.test(i.name);
const sum = (items) => Math.round(items.reduce((total, i) => total + monthly(i), 0));

/**
 * A budget in the other tools' terms, all per month. `loans` counts only the
 * payments that are clearly loans; `unclear` names one that might be ("Rent or
 * home loan"), for the visitor to decide.
 */
export function readBudget(plan) {
  if (!plan) return null;
  const { totals, used, left } = sumUp(plan);
  if (!(plan.pay > 0) || !(used > 0)) return null;
  const needs = plan.items.filter((i) => i.kind === "need" && i.amount > 0 && LOAN.test(i.name));
  const months = plan.log.filter((e) => e.spent.save > 0);
  return {
    income: Math.round(plan.pay),
    spending: Math.round(totals.need + totals.want),
    loans: sum(needs.filter((i) => !RENT.test(i.name))),
    unclear: needs.find((i) => RENT.test(i.name))?.name ?? null,
    // Extra debt payments are savings in a budget, but they don't reach a goal.
    forGoals: sum(plan.items.filter((i) => i.kind === "save" && !LOAN.test(i.name))),
    investing: sum(plan.items.filter(isInvesting)),
    left: Math.round(left),
    saved: { months: months.length, amount: Math.round(months.reduce((total, e) => total + e.spent.save, 0)) },
  };
}

export const myBudget = () => readBudget(loadPlan(thisMonth()));

/**
 * The Health Checkup's numbers that a budget knows. Loan payments only when it
 * has some, and never below what the visitor entered when an item might be a
 * loan: they may have counted it themselves.
 */
export function checkupPatch(budget, profile) {
  const theirs = budget.unclear ? Math.round(Number(profile?.monthlyDebtPayments) || 0) : 0;
  const loans = Math.max(budget.loans, theirs);
  return { monthlyIncome: budget.income, monthlyExpenses: budget.spending, ...(loans > 0 ? { monthlyDebtPayments: loans } : {}) };
}

export const matchesCheckup = (budget, profile) => Object.entries(checkupPatch(budget, profile)).every(([key, value]) => Math.round(Number(profile?.[key]) || 0) === value);

/** How the saved checkup stands against the budget: "none", "old" or "same". */
export function checkupState(budget) {
  const profile = getFinancialProfile();
  return !profile ? "none" : matchesCheckup(budget, profile) ? "same" : "old";
}

/**
 * The budget with `amount` a month invested, or null if it can't be done by
 * changing one item. Other investments stay as they are.
 */
export function withInvesting(plan, amount) {
  const mine = plan.items.filter(isInvesting);
  if (!mine.length) {
    if (plan.items.length >= MAX_ITEMS) return null;
    return { ...plan, items: [...plan.items, { id: `sip_${Date.now()}`, name: "Investments", kind: "save", amount, every: 1 }] };
  }
  const first = mine.find((i) => i.every === 1) ?? mine[0];
  const others = mine.filter((i) => i !== first).reduce((total, i) => total + monthly(i), 0);
  if (amount < others) return null;
  return { ...plan, items: plan.items.map((i) => (i === first ? { ...i, amount: (amount - others) * i.every } : i)) };
}

/** Saves a new monthly investment. Returns the budget as it was, to undo with, or null. */
export function saveInvesting(amount) {
  // Read again, in case the budget changed in another tab.
  const before = loadPlan(thisMonth());
  const next = before && withInvesting(before, amount);
  return next && savePlan(next) ? before : null;
}
