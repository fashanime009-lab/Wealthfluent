import { getItem, removeItem, setItem } from "../../utils/safeStorage.js";
import { exampleAmount } from "../../utils/exampleAmounts.js";
import { BUDGET } from "../../data/toolExamples.js";
import { ASSET_KEYS } from "./budgetItems.js";
import { yearLabel, yearOf } from "./financialYear.js";
import { addMonths, isMonth, monthName } from "./months.js";
import { monthlyReminder, toCsv } from "./planFiles.js";

// The Budget Planner's saved plan. It lives only in this browser.
//
// plan: { pay, payFrom, incomes: [{ id, month, kind, amount }], rule,
//         items: [{ id, name, kind, amount, every, owed, rate, worth, asset }], log }
//  - pay:   the monthly income the budget is built on
//  - payFrom: "typed", or "lowest"/"average" of the recorded months
//  - kind:  "need", "want" or "save"
//  - every: how many months one payment covers (1, 3 or 12)
//  - owed, rate:   for a loan, what's left to pay and its interest a year
//  - worth, asset: for savings, what they're worth today and what they're in.
//    All four are null until the visitor fills them in.
//  - log:   [{ month, pay, spent: { need, want, save }, planned: { ... } }]
//    `planned` is null for a month from before the plan: see plannedFor.
export const BUDGET_KEY = "finaiw-budget-planner";
export const MAX_ITEMS = 40;
export const YEARS_BACK = 50;
export const MAX_LOG = (YEARS_BACK + 1) * 12;
export const MAX_INCOMES = 3000;
export const KINDS = ["need", "want", "save"];
export const EVERY = [1, 3, 12];

export const INCOME_KINDS = { salary: "Salary", business: "Business", rent: "Rent or other", bonus: "Bonus or one-off" };
export const PAY_FROM = ["typed", "lowest", "average"];

export const RULES = [
  { id: "50-30-20", label: "50/30/20", need: 50, want: 30, save: 20 },
  { id: "60-20-20", label: "60/20/20", need: 60, want: 20, save: 20 },
  { id: "70-20-10", label: "70/20/10", need: 70, want: 20, save: 10 },
];
export const ruleOf = (plan) => RULES.find((r) => r.id === plan.rule) ?? RULES[0];

export const newItem = (item) => ({ name: "", amount: 0, every: 1, owed: null, rate: null, worth: null, asset: null, ...item });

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
  payFrom: "typed",
  incomes: [],
  rule: RULES[0].id,
  items: STARTERS.map(([kind, name, every = 1], i) => newItem({ id: `s_${i}`, kind, name, every })),
  log: [],
});

export function examplePlan(currency, now) {
  const plan = {
    pay: exampleAmount(BUDGET.pay, currency),
    payFrom: "typed",
    incomes: [],
    rule: RULES[0].id,
    items: BUDGET.items.map((item, i) => newItem({ id: `e_${i}`, ...item, amount: exampleAmount(item.amount, currency) })),
    log: [],
  };
  const spent = Object.fromEntries(KINDS.map((k) => [k, exampleAmount(BUDGET.spent[k], currency)]));
  return now ? logMonth(plan, addMonths(now, -1), spent, now) : plan;
}

const amount = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
const known = (v, most = 1e12) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Math.min(most, amount(v)));
const three = (o) => Object.fromEntries(KINDS.map((k) => [k, amount(o?.[k])]));

/** A plan we can trust, from anything read back in, or null if it isn't one. */
function cleanPlan(raw, now) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.items)) return null;
  const plan = {
    pay: amount(raw.pay),
    payFrom: PAY_FROM.includes(raw.payFrom) ? raw.payFrom : "typed",
    incomes: (Array.isArray(raw.incomes) ? raw.incomes : [])
      .filter((i) => i && isMonth(i.month) && Object.hasOwn(INCOME_KINDS, i.kind))
      .slice(0, MAX_INCOMES)
      .map((i, n) => ({ id: String(i.id ?? `p_${n}`), month: i.month, kind: i.kind, amount: amount(i.amount) })),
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
        owed: known(i.owed),
        rate: known(i.rate, 100),
        worth: known(i.worth),
        asset: ASSET_KEYS.includes(i.asset) ? i.asset : null,
      })),
    log: (Array.isArray(raw.log) ? raw.log : [])
      .filter((e) => e && isMonth(e.month))
      .slice(0, MAX_LOG)
      .map((e) => ({ month: e.month, pay: amount(e.pay), spent: three(e.spent), planned: e.planned ? three(e.planned) : null })),
  };
  return settle(plan, now);
}

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
export const loadPlan = (now) => cleanPlan(parse(getItem(BUDGET_KEY)), now);
export const backupOf = (plan) => JSON.stringify({ app: "finaiw-budget", version: 1, plan }, null, 2);
export function readBackup(text, now) {
  const raw = parse(text);
  return raw?.app === "finaiw-budget" ? cleanPlan(raw.plan, now) : null;
}
export const savePlan = (plan) => setItem(BUDGET_KEY, JSON.stringify(plan));
export const deletePlan = () => removeItem(BUDGET_KEY);

export const monthly = (item) => item.amount / item.every;

const total = (list) => list.reduce((sum, i) => sum + i.amount, 0);

/**
 * The regular income recorded in the last 12 months, month by month. Bonuses
 * are left out because they aren't certain (`withBonus` has them), and this
 * month because it may not be complete yet, unless it's all there is. Months
 * recorded with no income count in the average, but can't be the lowest: a
 * budget can't be built on nothing. Null with nothing recent.
 */
export function incomeStats(plan, now) {
  const from = addMonths(now, -12);
  const byMonth = {};
  for (const i of plan.incomes) {
    if (i.kind !== "bonus" && i.month >= from && i.month <= now) byMonth[i.month] = (byMonth[i.month] ?? 0) + i.amount;
  }
  if (Object.keys(byMonth).length > 1) delete byMonth[now];
  const months = Object.values(byMonth);
  if (!months.length) return null;
  const earned = months.filter((m) => m > 0);
  const all = months.reduce((a, b) => a + b, 0);
  const bonus = total(plan.incomes.filter((i) => i.kind === "bonus" && i.month >= from && i.month <= now && (i.month < now || now in byMonth)));
  return {
    count: months.length,
    empty: months.length - earned.length,
    lowest: earned.length ? Math.min(...earned) : 0,
    best: Math.max(...months),
    average: Math.round(all / months.length),
    withBonus: Math.round((all + bonus) / months.length),
  };
}

/** Keeps `pay` in step with the recorded months when the plan follows them. */
export function settle(plan, now) {
  const stats = plan.payFrom === "typed" ? null : incomeStats(plan, now);
  return stats ? { ...plan, pay: stats[plan.payFrom] } : plan;
}

/**
 * What came in during one month. A month with no regular income recorded falls
 * back to the usual pay (`usual` is then true), so a bonus on its own adds to it.
 */
export function incomeIn(plan, month) {
  const mine = plan.incomes.filter((i) => i.month === month);
  const regular = mine.filter((i) => i.kind !== "bonus");
  const base = regular.length ? total(regular) : (plan.log.find((e) => e.month === month)?.pay ?? plan.pay);
  return { amount: base + total(mine.filter((i) => i.kind === "bonus")), usual: !regular.length };
}

const leftOf = (income, spent) => income - spent.need - spent.want - spent.save;

/** A month's balances: + is money left (or saved beyond the plan), - is overspent. */
export function balanceOf({ income, spent, planned }) {
  return {
    need: planned.need - spent.need,
    want: planned.want - spent.want,
    save: spent.save - planned.save,
    left: leftOf(income, spent),
  };
}

const spentOn = (months, kind) => months.reduce((sum, m) => sum + (m.spent?.[kind] ?? 0), 0);

/**
 * Everything recorded, by year, newest first. A year starts in month `start`
 * (4 for April to March). Averages are over the months that have the number:
 * [{ year, label, months: [{ month, income, spent, left }], income, need,
 *    want, saved, left, filled, average: { income, need, want, saved } }].
 */
export function yearsOf(plan, start = 1) {
  const years = {};
  for (const month of new Set([...plan.log, ...plan.incomes].map((e) => e.month))) {
    const entry = plan.log.find((e) => e.month === month);
    // With no spending noted, count only income that was really recorded.
    const income = entry ? incomeIn(plan, month).amount : total(plan.incomes.filter((i) => i.month === month));
    const left = entry ? leftOf(income, entry.spent) : null;
    (years[yearOf(month, start)] ??= []).push({ month, income, spent: entry?.spent ?? null, left });
  }
  return Object.entries(years)
    .map(([year, months]) => {
      const filled = months.filter((m) => m.spent).length;
      const sums = { income: months.reduce((sum, m) => sum + m.income, 0), need: spentOn(months, "need"), want: spentOn(months, "want"), saved: spentOn(months, "save") };
      const each = (v) => (filled ? v / filled : null);
      return {
        year,
        label: yearLabel(Number(year), start),
        months: months.sort((a, b) => b.month.localeCompare(a.month)),
        ...sums,
        left: filled ? months.reduce((sum, m) => sum + (m.left ?? 0), 0) : null,
        filled,
        average: { income: sums.income / months.length, need: each(sums.need), want: each(sums.want), saved: each(sums.saved) },
      };
    })
    .sort((a, b) => b.year - a.year);
}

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
  return { ...plan, items: [...plan.items, newItem({ id: "savings", name: "Savings", kind: "save", amount: more })] };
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

// The plan a month is remembered with: as it was when first recorded, or
// today's. Null for a month over a year old, which today's plan says nothing about.
function planToKeep(plan, month, now) {
  const saved = plan.log.find((e) => e.month === month);
  if (saved && month < now) return saved.planned;
  return month < addMonths(now, -12) ? null : sumUp(plan).totals;
}

/** What a month is judged against: { amounts, byRule }. By rule means shares of that month's own income. */
export function plannedFor(plan, month, now) {
  const kept = planToKeep(plan, month, now);
  if (kept) return { amounts: kept, byRule: false };
  const income = incomeIn(plan, month).amount;
  const rule = ruleOf(plan);
  return { amounts: Object.fromEntries(KINDS.map((k) => [k, (income * rule[k]) / 100])), byRule: true };
}

/** Record how a month went. A second record for the same month replaces the first. */
export function logMonth(plan, month, spent, now) {
  const before = plan.log.find((e) => e.month === month);
  const entry = { month, pay: month < now && before ? before.pay : plan.pay, spent: three(spent), planned: planToKeep(plan, month, now) };
  return { ...plan, log: [entry, ...plan.log.filter((e) => e.month !== month)].sort((a, b) => b.month.localeCompare(a.month)).slice(0, MAX_LOG) };
}

export const KIND_NAMES = { need: "Needs", want: "Wants", save: "Savings" };
const EVERY_NAMES = { 1: "every month", 3: "every 3 months", 12: "every year" };

export function budgetCsv(plan, start = 1) {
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
    ...(plan.log.length || plan.incomes.length
      ? [
          [],
          ["Month", "Income", "Needs", "Wants", "Saved", "Left"],
          ...yearsOf(plan, start).flatMap((y) => y.months.map((m) => [monthName(m.month, "short"), money(m.income), ...KINDS.map((k) => (m.spent ? money(m.spent[k]) : "")), m.spent ? money(m.left) : ""])),
        ]
      : []),
    ...(plan.log.length || plan.incomes.length
      ? [[], [start === 1 ? "Year" : "Financial year", "Income", "Needs", "Wants", "Saved", "Left"], ...yearsOf(plan, start).map((y) => [y.label, money(y.income), ...(y.filled ? [money(y.need), money(y.want), money(y.saved), money(y.left)] : ["", "", "", ""])])]
      : []),
    ...(plan.incomes.length
      ? [[], ["Month", "Income from", "Amount"], ...[...plan.incomes].sort((a, b) => b.month.localeCompare(a.month)).map((i) => [monthName(i.month, "short"), INCOME_KINDS[i.kind], money(i.amount)])]
      : []),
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
