import { getItem, removeItem, setItem } from "../../utils/safeStorage.js";
import { exampleAmount } from "../../utils/exampleAmounts.js";
import { BUDGET, CALENDAR } from "../../data/toolExamples.js";
import { TAX_DATES, TAX_WHO } from "../../data/taxDatesIndia.js";
import { getCheckups } from "../../engine/financialProfile.js";
import { myDebts } from "./budgetDebts.js";
import { run as runDebts } from "./debtPlan.js";
import { goalName, loadPlan as loadGoals } from "./goalPlan.js";
import { CHECK_EVERY } from "./healthPlan.js";
import { addMonths, isMonth, monthsBetween, pad, thisMonth } from "./months.js";
import { calendarFile } from "./planFiles.js";

// The Money Calendar's saved plan. It lives only in this browser.
//
// plan: { entries: [{ id, name, kind, amount, every, month, day, budgetId, group, seen }],
//         pot, tax: { who, advance }, balance: { amount, on } | null, paid }
//  - kind:  "in" (income), "out" (a bill or spending) or "save"
//  - every: months between payments (1, 3, 6 or 12), or 0 for once
//  - month: a month it falls in. Null until the visitor says when: a budget
//           knows a bill is yearly, but not which month.
//  - day:   1 to 31, or 0 for no fixed day (groceries)
//  - budgetId: the Budget Planner item it came from, if any
//  - group:  "need" or "want", for an entry the budget sorted
//  - seen:   the budget's { amount, every } when it was last taken from there
//  - balance: what the visitor said was in their account, and on which date
//  - paid:  { "entryId@2027-01-05": "2027-01-04" }: due date, then when ticked
//  - pot:   already put aside for the bills that don't come monthly
export const CALENDAR_KEY = "finaiw-money-calendar";
export const MAX_ENTRIES = 80;
export const MONTHS = 12;
export const KINDS = ["in", "out", "save"];
export const EVERY = [1, 3, 6, 12, 0];

export const emptyPlan = () => ({ entries: [], pot: 0, tax: { who: "none", advance: false }, balance: null, paid: {} });

export function examplePlan(currency, now) {
  const amount = (v) => exampleAmount(v, currency);
  const pay = { id: "e_pay", name: "Salary", kind: "in", amount: amount(BUDGET.pay), every: 1, month: now, day: CALENDAR.payday, budgetId: null };
  const items = BUDGET.items.map((item, i) => {
    const { day = 0, inMonths = 0 } = CALENDAR.when[item.name] ?? {};
    return { id: `e_${i}`, name: item.name, kind: item.kind === "save" ? "save" : "out", amount: amount(item.amount), every: item.every ?? 1, month: addMonths(now, inMonths), day, budgetId: null, group: item.kind === "save" ? null : item.kind };
  });
  return { ...emptyPlan(), entries: [pay, ...items], tax: { who: currency === "INR" ? "salary" : "none", advance: false } };
}

const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const amount = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);

function cleanPlan(raw) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.entries)) return null;
  return {
    entries: raw.entries
      .filter((e) => e && KINDS.includes(e.kind))
      .slice(0, MAX_ENTRIES)
      .map((e, i) => ({
        id: String(e.id ?? `c_${i}`),
        name: typeof e.name === "string" ? e.name : "",
        kind: e.kind,
        amount: amount(e.amount),
        every: EVERY.includes(e.every) ? e.every : 1,
        month: isMonth(e.month) ? e.month : null,
        day: Number.isInteger(e.day) && e.day >= 0 && e.day <= 31 ? e.day : 0,
        budgetId: typeof e.budgetId === "string" ? e.budgetId : null,
        group: e.group === "need" || e.group === "want" ? e.group : null,
        seen: e.seen ? { amount: amount(e.seen.amount), every: EVERY.includes(e.seen.every) ? e.seen.every : 1 } : null,
      })),
    pot: amount(raw.pot),
    tax: { who: TAX_WHO.some((w) => w.id === raw.tax?.who) ? raw.tax.who : "none", advance: raw.tax?.advance === true },
    balance: raw.balance && isDate(raw.balance.on) ? { amount: amount(raw.balance.amount), on: raw.balance.on } : null,
    paid: Object.fromEntries(Object.entries(raw.paid && typeof raw.paid === "object" ? raw.paid : {}).filter(([key, on]) => isDate(key.split("@").at(-1)) && isDate(on))),
  };
}

export function loadPlan() {
  try {
    return cleanPlan(JSON.parse(getItem(CALENDAR_KEY)));
  } catch {
    return null;
  }
}
export const savePlan = (plan) => setItem(CALENDAR_KEY, JSON.stringify(plan));
export const deletePlan = () => removeItem(CALENDAR_KEY);

export const daysIn = (month) => new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();

/** Whether an entry falls in a month. A repeating one does so in both directions. */
export function fallsIn(entry, month) {
  if (entry.every === 1) return true;
  if (!entry.month) return false;
  const n = monthsBetween(entry.month, month);
  return entry.every === 0 ? n === 0 : n % entry.every === 0;
}

// The 31st becomes the 30th or 28th in a shorter month.
export const dayIn = (entry, month) => Math.min(entry.day, daysIn(month));

export const needsMonth = (plan) => plan.entries.filter((e) => e.amount > 0 && e.every !== 1 && !e.month);

/** Tax dates in one month for what the visitor chose: [{ id, name, day }]. */
export function taxIn({ who, advance }, month) {
  if (who === "none") return [];
  const m = Number(month.slice(5, 7));
  return TAX_DATES.filter((d) => d.month === m && (d.advance ? advance : !d.who || d.who === who)).map(({ id, name, day }) => ({ id, name, day }));
}

/** Dates the visitor's other plans know: [{ id, month, name, to }]. */
export function milestones(now = thisMonth()) {
  const list = [];
  const goals = loadGoals(now);
  for (const g of goals?.goals ?? []) if (g.target > g.saved) list.push({ id: `goal-${g.id}`, month: g.due, name: `${goalName(g)}: money needed`, to: "/financial-goal-planner" });
  const debts = myDebts(now);
  const months = debts && runDebts(debts)?.months;
  if (months) list.push({ id: "debt-free", month: addMonths(debts.month, months - 1), name: "Debt-free, on your plan", to: "/debt-payoff-planner" });
  const last = getCheckups().at(-1);
  if (last) {
    const due = addMonths(last.month, CHECK_EVERY);
    list.push({ id: "checkup", month: due < now ? now : due, name: "Time for a health checkup", to: "/financial-health-checkup" });
  }
  return list;
}

/**
 * The next 12 months, this one first:
 * [{ month, income, regular, extra, out, left, items: [{ ...entry, day }] }].
 * `regular` goes out every month and `extra` doesn't.
 */
export function yearFrom(plan, now) {
  return Array.from({ length: MONTHS }, (_, i) => {
    const month = addMonths(now, i);
    const items = plan.entries
      .filter((e) => e.amount > 0 && fallsIn(e, month))
      .map((e) => ({ ...e, day: dayIn(e, month) }))
      .sort((a, b) => (a.day || 99) - (b.day || 99));
    const sum = (test) => items.filter(test).reduce((total, e) => total + e.amount, 0);
    const income = sum((e) => e.kind === "in");
    const regular = sum((e) => e.kind !== "in" && e.every === 1);
    const extra = sum((e) => e.kind !== "in" && e.every !== 1);
    return { month, income, regular, extra, out: regular + extra, left: income - regular - extra, items };
  });
}

/**
 * The least to put aside every month, from this one, so the pot always covers
 * the next bill that doesn't come monthly. Bills already past this month are
 * taken as paid.
 */
export function setAside(plan, now, today) {
  let due = 0;
  let most = 0;
  yearFrom(plan, now).forEach(({ items }, i) => {
    due += items.filter((e) => e.kind !== "in" && e.every !== 1 && !(i === 0 && e.day > 0 && e.day < today)).reduce((total, e) => total + e.amount, 0);
    most = Math.max(most, (due - plan.pot) / (i + 1));
  });
  return { monthly: Math.ceil(most - 1e-9), total: due };
}

/** What the page says about the year. */
export function sumUp(plan, now, today) {
  const year = yearFrom(plan, now);
  const aside = setAside(plan, now, today);
  const heaviest = year.reduce((top, m) => (m.out > top.out ? m : top));
  // Pay that comes every month, so a bonus doesn't make every month look rich.
  const pay = plan.entries.filter((e) => e.kind === "in" && e.every === 1).reduce((total, e) => total + e.amount, 0);
  const usual = year[0].regular;
  return { year, aside, heaviest, usual, pay, short: year.filter((m) => m.income > 0 && m.left < -0.5), spread: usual + aside.monthly };
}

// ---- The Budget Planner's items

const fromItem = (item) => ({ name: item.name, kind: item.kind === "save" ? "save" : "out", amount: item.amount, every: item.every, group: item.kind === "save" ? null : item.kind });

/** The budget as calendar entries, without the dates it doesn't know. */
function budgetEntries(budget) {
  const items = budget.items.filter((i) => i.amount > 0).map((i) => ({ budgetId: i.id, ...fromItem(i) }));
  return budget.pay > 0 ? [{ budgetId: "pay", name: "Take-home pay", kind: "in", amount: budget.pay, every: 1, group: null }, ...items] : items;
}

const agrees = (a, b) => !!a && a.amount === b.amount && a.every === b.every;
const taken = (entry, b) => ({ ...entry, amount: b.amount, every: b.every, group: b.group, seen: { amount: b.amount, every: b.every } });

/**
 * Follows the budget: an amount that changed there changes here, unless the
 * visitor gave it another amount on the calendar.
 */
export function syncBudget(plan, budget) {
  const byId = Object.fromEntries((budget ? budgetEntries(budget) : []).map((b) => [b.budgetId, b]));
  return {
    ...plan,
    entries: plan.entries.map((e) => {
      const b = byId[e.budgetId];
      if (!b) return e;
      return agrees(e.seen, e) || agrees(e, b) ? taken(e, b) : { ...e, group: b.group };
    }),
  };
}

/** One month's money, split the way the budget splits it. */
export function monthSplit({ items }) {
  const of = (test) => items.filter(test).reduce((total, e) => total + e.amount, 0);
  const parts = { in: of((e) => e.kind === "in"), need: of((e) => e.group === "need" && e.kind === "out"), want: of((e) => e.group === "want" && e.kind === "out"), other: of((e) => e.kind === "out" && !e.group), save: of((e) => e.kind === "save") };
  return { ...parts, left: parts.in - parts.need - parts.want - parts.other - parts.save };
}

/** What the budget has that the calendar doesn't: { added, changed }, as counts. */
export function budgetNews(plan, budget) {
  const mine = Object.fromEntries(plan.entries.filter((e) => e.budgetId).map((e) => [e.budgetId, e]));
  const list = budget ? budgetEntries(budget) : [];
  return {
    added: list.filter((b) => !mine[b.budgetId]).length,
    changed: list.filter((b) => mine[b.budgetId] && !agrees(mine[b.budgetId], b) && !agrees(mine[b.budgetId].seen, b)).length,
  };
}

/** Brings the budget in. Amounts are updated; names and dates set here are kept. */
export function withBudget(plan, budget, now) {
  const list = budgetEntries(budget);
  const byId = Object.fromEntries(list.map((b) => [b.budgetId, b]));
  const kept = plan.entries.map((e) => (byId[e.budgetId] ? taken(e, byId[e.budgetId]) : e));
  const have = new Set(kept.map((e) => e.budgetId));
  const added = list.filter((b) => !have.has(b.budgetId)).map((b) => ({ id: `b_${b.budgetId}`, day: 0, month: b.every === 1 ? now : null, ...taken(b, b) }));
  return { ...plan, entries: [...kept, ...added].slice(0, MAX_ENTRIES) };
}

// ---- Calendar file

/** The first month from `now` an entry falls in, not counting days gone by. Null if none. */
export function nextMonth(entry, now, today) {
  for (let i = 0; i <= MONTHS; i += 1) {
    const month = addMonths(now, i);
    if (fallsIn(entry, month) && !(i === 0 && dayIn(entry, month) < today)) return month;
  }
  return null;
}

/**
 * Everything with a date, for a phone or computer calendar. It covers a year
 * and leaves amounts out, since they change and calendars get shared.
 */
export function calendarOf(plan, now, today, stamp) {
  const events = [];
  for (const e of plan.entries) {
    const month = e.day > 0 && e.amount > 0 && nextMonth(e, now, today);
    if (!month) continue;
    const name = e.name || "Money date";
    events.push({
      id: e.id,
      month,
      day: e.day,
      every: e.every,
      count: e.every ? MONTHS / e.every : 1,
      title: e.kind === "in" ? `${name} arrives` : e.kind === "save" ? `Move money: ${name}` : `${name} due`,
      // A week's warning for the ones that are easy to forget.
      early: e.kind === "out" && e.every !== 1,
    });
  }
  for (let i = 0; i <= MONTHS; i += 1) {
    const month = addMonths(now, i);
    for (const t of taxIn(plan.tax, month)) {
      const seen = events.some((e) => e.id === `tax-${t.id}`);
      if (!seen && !(i === 0 && t.day < today)) events.push({ id: `tax-${t.id}`, month, day: t.day, every: 0, count: 1, title: t.name, early: true });
    }
  }
  return { count: events.length, text: calendarFile(events, stamp) };
}

export const dateOf = (month, day) => `${month}-${pad(day)}`;
