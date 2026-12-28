// The loans in the visitor's budget, in the Debt Payoff Planner. A linked debt
// and its budget item are one thing: a change to either shows in both.
import { isLoan } from "./budgetItems.js";
import { loadPlan as loadBudget, monthly, savePlan as saveBudget } from "./budgetPlan.js";
import { MAX_DEBTS, emptyPlan, loadPlan, savePlan } from "./debtPlan.js";
import { thisMonth } from "./months.js";

const round = (v) => Math.round(v * 100) / 100;
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
// owed is 0 once a loan has been paid off here.
const loansIn = (budget) => (budget?.items ?? []).filter((i) => isLoan(i) && i.owed !== 0 && (i.amount > 0 || i.owed > 0));

const take = (debt, item) => ({ ...debt, budgetId: item.id, balance: item.owed ?? debt.balance, rate: item.rate ?? debt.rate, minPayment: item.amount > 0 ? round(monthly(item)) : debt.minPayment });

/** Linked debts with the budget's latest numbers. */
export function syncDebts(plan, budget) {
  const byId = Object.fromEntries((budget?.items ?? []).map((i) => [i.id, i]));
  return { ...plan, debts: plan.debts.map((d) => (byId[d.budgetId] ? take(d, byId[d.budgetId]) : d)) };
}

/** Loans the budget has and this plan doesn't. */
export const loansToAdd = (plan, budget) => loansIn(budget).filter((i) => !plan.debts.some((d) => d.budgetId === i.id));

/** Brings them in. One already here under the same name is linked, not doubled. */
export function addLoans(plan, budget) {
  const debts = [...plan.debts];
  for (const item of loansToAdd(plan, budget)) {
    const at = debts.findIndex((d) => !d.budgetId && same(d.name, item.name));
    if (at >= 0) debts[at] = take(debts[at], item);
    else if (debts.length < MAX_DEBTS) {
      const color = Math.max(-1, ...debts.map((d) => d.color)) + 1;
      debts.push(take({ id: `b_${item.id}`, name: item.name, balance: 0, rate: 0, minPayment: 0, color }, item));
    }
  }
  return { ...plan, debts };
}

/** A plan made of the budget's loans, or null when it has none. */
export const planFromBudget = (budget, now) => (loansIn(budget).length ? addLoans(emptyPlan(now), budget) : null);

/** The visitor's debts: their saved plan, or else what the budget knows. */
export function myDebts(now, budget = loadBudget(now)) {
  const plan = loadPlan(now);
  return plan ? syncDebts(plan, budget) : planFromBudget(budget, now);
}

/** Saves the plan, and what changed on linked debts in the budget too. */
export function saveDebts(plan) {
  const budget = loadBudget(thisMonth());
  const byId = Object.fromEntries(plan.debts.filter((d) => d.budgetId).map((d) => [d.budgetId, d]));
  let changed = false;
  const items = (budget?.items ?? []).map((i) => {
    const d = byId[i.id];
    if (!d) return i;
    const next = { ...i };
    // A blank amount here is only an unanswered question until it was known.
    if (d.balance !== i.owed && (d.balance > 0 || i.owed !== null)) next.owed = d.balance;
    if (d.rate !== i.rate && (d.rate > 0 || i.rate !== null)) next.rate = d.rate;
    if (d.minPayment > 0 && d.minPayment !== round(monthly(i))) next.amount = d.minPayment * i.every;
    if (next.owed !== i.owed || next.rate !== i.rate || next.amount !== i.amount) changed = true;
    return next;
  });
  if (changed) saveBudget({ ...budget, items });
  return savePlan(plan);
}
