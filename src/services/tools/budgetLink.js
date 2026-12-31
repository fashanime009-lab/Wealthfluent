// How the visitor's saved budget reaches the other tools, and what they send
// back: a new monthly investment, what a loan still owes, what savings are worth.
import { getFinancialProfile } from "../../engine/financialProfile.js";
import { ASSET_KEYS, assetOf, isEmergency, isExtraDebt, isInvesting, isInvestment, isLoan, isLongTerm, maybeLoan } from "./budgetItems.js";
import { MAX_ITEMS, incomeIn, loadPlan, monthly, newItem, savePlan, sumUp } from "./budgetPlan.js";
import { addMonths, thisMonth } from "./months.js";

const sum = (items) => Math.round(items.reduce((total, i) => total + monthly(i), 0));
const add = (items, key) => Math.round(items.reduce((total, i) => total + (i[key] ?? 0), 0));

/**
 * A budget in the other tools' terms, all per month. `loans` counts only the
 * payments that are clearly loans; `unclear` names one that might be ("Rent or
 * home loan"), for the visitor to decide.
 */
export function readBudget(plan) {
  if (!plan) return null;
  const { totals, used, left } = sumUp(plan);
  if (!(plan.pay > 0) || !(used > 0)) return null;
  const loans = plan.items.filter(isLoan);
  const months = plan.log.filter((e) => e.spent.save > 0);
  return {
    income: Math.round(plan.pay),
    spending: Math.round(totals.need + totals.want),
    needs: Math.round(totals.need),
    wants: Math.round(totals.want),
    loans: sum(loans),
    owed: add(loans, "owed"),
    unclear: plan.items.find((i) => maybeLoan(i) && i.amount > 0)?.name ?? null,
    // Extra debt payments are savings in a budget, but they don't reach a goal.
    forGoals: sum(plan.items.filter((i) => i.kind === "save" && !isExtraDebt(i))),
    extraDebt: sum(plan.items.filter(isExtraDebt)),
    investing: sum(plan.items.filter(isInvesting)),
    // Money that stays invested until work stops.
    longTerm: sum(plan.items.filter(isLongTerm)),
    emergency: add(plan.items.filter(isEmergency), "worth"),
    worth: add(plan.items.filter(isInvestment), "worth"),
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
  // A budget may not know everything owned or owed, so it never lowers a total.
  const least = (key, value) => (value > 0 ? { [key]: Math.max(value, Math.round(Number(profile?.[key]) || 0)) } : {});
  return {
    monthlyIncome: budget.income,
    monthlyExpenses: budget.spending,
    ...filled({ monthlyDebtPayments: loans, emergencyFundAmount: budget.emergency }),
    ...least("totalAssets", budget.worth + budget.emergency),
    ...least("totalLiabilities", budget.owed),
  };
}

export const matchesCheckup = (budget, profile) => Object.entries(checkupPatch(budget, profile)).every(([key, value]) => Math.round(Number(profile?.[key]) || 0) === value);

const filled = (patch) => Object.fromEntries(Object.entries(patch).filter(([, value]) => value > 0));

/** For the Retirement Calculator. Loan payments are left out: they're usually over by then. */
export const retirementPatch = (budget, retired = false) => filled({ monthly: retired ? 0 : budget.longTerm, spending: budget.spending - budget.loans });

/** For the FIRE Calculator, which asks for today's spending, loans and all. */
export const firePatch = (budget) => filled({ monthlyExpenses: budget.spending, monthlyInvestment: budget.longTerm });

/**
 * For the Wealth Age Calculator. A budget may not list everything owned or
 * owed, so those two are only filled in when it has them.
 */
export const wealthAgePatch = (budget) => ({
  monthlyIncome: budget.income,
  monthlySavings: budget.forGoals + budget.extraDebt,
  ...filled({ investments: budget.worth + budget.emergency, debt: budget.owed }),
});

/**
 * One-off money from the last 12 months, for the Lumpsum Calculator:
 *  - bonus: the latest month with one, { month, amount }
 *  - spare: what was left over in the months recorded, { months, amount }
 */
export function lumpsOf(plan, now) {
  const from = addMonths(now, -12);
  const recent = (e) => e.month >= from && e.month <= now;
  const bonuses = (plan?.incomes ?? []).filter((i) => i.kind === "bonus" && i.amount > 0 && recent(i));
  const month = bonuses.reduce((latest, i) => (i.month > latest ? i.month : latest), "");
  const months = (plan?.log ?? []).filter(recent);
  const spare = Math.round(months.reduce((total, e) => total + incomeIn(plan, e.month).amount - e.spent.need - e.spent.want - e.spent.save, 0));
  return {
    bonus: month ? { month, amount: Math.round(bonuses.filter((i) => i.month === month).reduce((total, i) => total + i.amount, 0)) } : null,
    spare: spare > 0 ? { months: months.length, amount: spare } : null,
  };
}
export const myLumps = () => lumpsOf(loadPlan(thisMonth()), thisMonth());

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
    return { ...plan, items: [...plan.items, newItem({ id: `sip_${Date.now()}`, name: "Investments", kind: "save", amount })] };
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

/**
 * What goals can have each month: what's saved for them, plus anything left
 * over, less any overspend. Below zero, the budget itself is short.
 */
export const freeForGoals = (budget) => budget.forGoals + budget.left;

/** The investments in a budget: [{ id, name, monthly, worth, asset }]. */
export const investmentsOf = (plan) =>
  (plan?.items ?? []).filter((i) => isInvestment(i) && (i.amount > 0 || i.worth > 0)).map((i) => ({ id: i.id, name: i.name, monthly: monthly(i), worth: i.worth, asset: assetOf(i) }));

/** What they're worth, by what they're held in. Null until one has a value. */
export function holdingsOf(plan) {
  const list = investmentsOf(plan).filter((i) => i.worth > 0);
  return list.length ? Object.fromEntries(ASSET_KEYS.map((key) => [key, list.filter((i) => i.asset === key).reduce((total, i) => total + i.worth, 0)])) : null;
}

/** Changes one item in the saved budget. Returns the new budget, or null. */
export function saveItem(id, patch) {
  const plan = loadPlan(thisMonth());
  if (!plan) return null;
  const next = { ...plan, items: plan.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) };
  return savePlan(next) ? next : null;
}
