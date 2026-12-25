import { getItem, removeItem, setItem } from "../../utils/safeStorage.js";
import { exampleAmount } from "../../utils/exampleAmounts.js";
import { BUDGET } from "../../data/toolExamples.js";
import { isMonth, monthName } from "./months.js";
import { monthlyReminder, toCsv } from "./planFiles.js";

// The Budget Planner's saved plan. It lives only in this browser.
//
// plan: { pay, rule, items: [{ id, name, kind, amount, every }], log }
//  - kind:  "need", "want" or "save"
//  - every: how many months one payment covers (1, 3 or 12)
//  - log:   [{ month, pay, spent: { need, want, save }, planned: { ... } }]
export const BUDGET_KEY = "finaiw-budget-planner";
export const MAX_ITEMS = 40;
export const MAX_LOG = 24;
export const KINDS = ["need", "want", "save"];
export const EVERY = [1, 3, 12];

export const RULES = [
  { id: "50-30-20", label: "50/30/20", need: 50, want: 30, save: 20 },
  { id: "60-20-20", label: "60/20/20", need: 60, want: 20, save: 20 },
  { id: "70-20-10", label: "70/20/10", need: 70, want: 20, save: 10 },
];
export const ruleOf = (plan) => RULES.find((r) => r.id === plan.rule) ?? RULES[0];

const STARTERS = [
  ["need", "Rent or home loan"],
  ["need", "Groceries"],
  ["need", "Bills and phone"],
  ["need", "Transport"],
  ["need", "Insurance", 12],
  ["want", "Eating out"],
  ["want", "Shopping"],
  ["want", "Subscriptions"],
  ["want", "Travel", 12],
  ["save", "Emergency fund"],
  ["save", "Investments"],
];

// The usual things, waiting for amounts: quicker to fill in than an empty list.
export const starterPlan = () => ({
  pay: 0,
  rule: RULES[0].id,
  items: STARTERS.map(([kind, name, every = 1], i) => ({ id: `s_${i}`, kind, name, amount: 0, every })),
  log: [],
});

export const examplePlan = (currency) => ({
  pay: exampleAmount(BUDGET.pay, currency),
  rule: RULES[0].id,
  items: BUDGET.items.map((item, i) => ({ id: `e_${i}`, every: 1, ...item, amount: exampleAmount(item.amount, currency) })),
  log: [],
});

const amount = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
const three = (o) => Object.fromEntries(KINDS.map((k) => [k, amount(o?.[k])]));

export function loadPlan() {
  let raw;
  try {
    raw = JSON.parse(getItem(BUDGET_KEY));
  } catch {
    return null;
  }
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.items)) return null;
  return {
    pay: amount(raw.pay),
    rule: ruleOf(raw).id,
    items: raw.items
      .filter((i) => i && KINDS.includes(i.kind))
      .slice(0, MAX_ITEMS)
      .map((i, n) => ({
        id: String(i.id ?? `i_${n}`),
        name: typeof i.name === "string" ? i.name : "",
        kind: i.kind,
        amount: amount(i.amount),
        every: EVERY.includes(i.every) ? i.every : 1,
      })),
    log: (Array.isArray(raw.log) ? raw.log : [])
      .filter((e) => e && isMonth(e.month))
      .slice(0, MAX_LOG)
      .map((e) => ({ month: e.month, pay: amount(e.pay), spent: three(e.spent), planned: three(e.planned) })),
  };
}
export const savePlan = (plan) => setItem(BUDGET_KEY, JSON.stringify(plan));
export const deletePlan = () => removeItem(BUDGET_KEY);

export const monthly = (item) => item.amount / item.every;

/** Everything the page shows about a plan. Shares are % of pay, or null with no pay. */
export function sumUp(plan) {
  const rule = ruleOf(plan);
  const totals = Object.fromEntries(KINDS.map((k) => [k, plan.items.filter((i) => i.kind === k).reduce((sum, i) => sum + monthly(i), 0)]));
  const used = totals.need + totals.want + totals.save;
  const share = (v) => (plan.pay > 0 ? (v / plan.pay) * 100 : null);
  return {
    totals,
    shares: Object.fromEntries(KINDS.map((k) => [k, share(totals[k])])),
    targets: Object.fromEntries(KINDS.map((k) => [k, (plan.pay * rule[k]) / 100])),
    used,
    left: plan.pay - used,
    // Set aside each month for needs and wants that don't come monthly.
    aside: Object.fromEntries(["need", "want"].map((k) => [k, plan.items.filter((i) => i.kind === k && i.every > 1).reduce((sum, i) => sum + monthly(i), 0)])),
  };
}

/** The first rule with room for these needs, or null when none has. */
export function ruleThatFits(plan) {
  const { need } = sumUp(plan).shares;
  return need === null ? null : (RULES.find((r) => need <= r.need + 1e-9) ?? null);
}

/** Put `more` a month into savings: on top of the first monthly saving, or as a new one. */
export function addToSavings(plan, more) {
  if (more <= 0) return plan;
  const at = plan.items.findIndex((i) => i.kind === "save" && i.every === 1);
  if (at >= 0) return { ...plan, items: plan.items.map((i, n) => (n === at ? { ...i, amount: i.amount + more } : i)) };
  return { ...plan, items: [...plan.items, { id: "savings", name: "Savings", kind: "save", amount: more, every: 1 }] };
}

/**
 * Spend `pct`% less on one item. The money first closes any overspend, and
 * only what remains goes to savings.
 */
export function cutItem(plan, id, pct) {
  const item = plan.items.find((i) => i.id === id);
  const freed = (monthly(item) * pct) / 100;
  const over = Math.max(0, -sumUp(plan).left);
  const next = { ...plan, items: plan.items.map((i) => (i.id === id ? { ...i, amount: i.amount * (1 - pct / 100) } : i)) };
  return { freed, plan: addToSavings(next, Math.max(0, freed - over)) };
}

/** Savings as a % of pay after a rise of `rise`%, if `kept`% of the rise is saved. */
export function savedAfterRise(plan, rise, kept) {
  const extra = (plan.pay * rise) / 100;
  return ((sumUp(plan).totals.save + (extra * kept) / 100) / (plan.pay + extra)) * 100;
}

/** Months of this saving until it covers `months` of needs, or null if never. */
export function monthsToCushion(plan, months = 3) {
  const { need, save } = sumUp(plan).totals;
  return need > 0 && save > 0 ? Math.ceil((need * months) / save - 1e-9) : null;
}

// "12.5%" or "20%": one decimal only when it says something, so shares add up.
export const percent = (v) => `${Number(v.toFixed(1))}%`;

export const perWeek = (aMonth) => (aMonth * 12) / 52;

/** Record how a month went. A second record for the same month replaces the first. */
export function logMonth(plan, month, spent) {
  const entry = { month, pay: plan.pay, spent: three(spent), planned: sumUp(plan).totals };
  return { ...plan, log: [entry, ...plan.log.filter((e) => e.month !== month)].sort((a, b) => b.month.localeCompare(a.month)).slice(0, MAX_LOG) };
}

export const KIND_NAMES = { need: "Needs", want: "Wants", save: "Savings" };
const EVERY_NAMES = { 1: "every month", 3: "every 3 months", 12: "every year" };

export function budgetCsv(plan) {
  const money = (v) => Math.round(v * 100) / 100;
  const { totals, targets, left } = sumUp(plan);
  const share = (v) => (plan.pay > 0 ? Math.round((v / plan.pay) * 1000) / 10 : "");
  return toCsv([
    ["Group", "Item", "Amount", "Paid", "Per month", "% of pay"],
    ...KINDS.flatMap((k) => plan.items.filter((i) => i.kind === k && i.amount > 0).map((i) => [KIND_NAMES[k], i.name || "Unnamed", money(i.amount), EVERY_NAMES[i.every], money(monthly(i)), share(monthly(i))])),
    [],
    ["Summary", "", "", "", "Per month", "% of pay", `${ruleOf(plan).label} target`],
    ["Take-home pay", "", "", "", money(plan.pay), share(plan.pay)],
    ...KINDS.map((k) => [KIND_NAMES[k], "", "", "", money(totals[k]), share(totals[k]), money(targets[k])]),
    ["Left over", "", "", "", money(left), share(left)],
    ...(plan.log.length ? [[], ["Month", "Needs", "Wants", "Saved"], ...plan.log.map((e) => [monthName(e.month, "short"), ...KINDS.map((k) => money(e.spent[k]))])] : []),
  ]);
}

export const paydayReminder = (month, day, now) =>
  monthlyReminder({
    month,
    day,
    count: 12,
    title: "Payday: move your savings first",
    text: "Open your budget to see how much to move, then note how last month went.",
    path: "/budget-planner",
    now,
  });
