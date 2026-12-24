import { getItem, removeItem, setItem } from "../../utils/safeStorage.js";
import { exampleAmount } from "../../utils/exampleAmounts.js";
import { DEBTS, DEBT_EXTRA } from "../../data/toolExamples.js";
import { compareDebtStrategies, planPayoff } from "./debtPayoffStrategy.js";

// The Debt Payoff Planner's saved plan: the visitor's debts, how they're
// paying them off, and the payments ticked off so far. It lives only in this
// browser. Months are "YYYY-MM" strings.
//
// plan: { debts: [{ id, name, balance, rate, minPayment, color }], extra,
//         strategy, lump: { amount, month }, month, log: [{ month, paid,
//         interest, lump, before }] }
//  - month: the next payment to make
//  - before: the debts as they were, so a tick can be undone
export const DEBT_PLAN_KEY = "finaiw-debt-payoff-planner";
export const MAX_DEBTS = 12;

const pad = (n) => String(n).padStart(2, "0");
const index = (month) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1;

export const thisMonth = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
export const addMonths = (month, n) => {
  const i = index(month) + n;
  return `${Math.floor(i / 12)}-${pad((i % 12) + 1)}`;
};
export const monthsBetween = (from, to) => index(to) - index(from);
export const monthName = (month, style = "long") =>
  new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1).toLocaleDateString("en-GB", { month: style, year: "numeric" });

export function emptyPlan(month) {
  return { debts: [], extra: 0, strategy: "avalanche", lump: { amount: 0, month }, month, log: [] };
}

export function examplePlan(currency, month) {
  return {
    ...emptyPlan(month),
    debts: DEBTS.map((d, i) => ({
      ...d,
      color: i,
      balance: exampleAmount(d.balance, currency),
      minPayment: exampleAmount(d.minPayment, currency),
    })),
    extra: exampleAmount(DEBT_EXTRA, currency),
  };
}

const amount = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
const isMonth = (v) => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const cleanDebts = (debts) =>
  (Array.isArray(debts) ? debts : [])
    .filter((d) => d && typeof d === "object")
    .slice(0, MAX_DEBTS)
    .map((d, i) => ({
      id: String(d.id ?? `d_${i}`),
      name: typeof d.name === "string" ? d.name : "",
      balance: amount(d.balance),
      rate: Math.min(100, amount(d.rate)),
      minPayment: amount(d.minPayment),
      color: Number.isInteger(d.color) ? d.color : i,
    }));

// The planner used to save its own example on the first visit. Someone who
// only looked shouldn't come back to a "saved plan" they never made.
const isOldExample = (debts) =>
  debts.length === DEBTS.length &&
  ["INR", "JPY", "USD"].some((currency) =>
    DEBTS.every(
      (d, i) =>
        debts[i].id === d.id &&
        debts[i].name === d.name &&
        debts[i].rate === d.rate &&
        debts[i].balance === exampleAmount(d.balance, currency) &&
        debts[i].minPayment === exampleAmount(d.minPayment, currency)
    )
  );

export function loadPlan(month) {
  let raw;
  try {
    raw = JSON.parse(getItem(DEBT_PLAN_KEY));
  } catch {
    return null;
  }
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.debts)) return null;
  const debts = cleanDebts(raw.debts);
  if (raw.version !== 2 && (debts.length === 0 || isOldExample(debts))) return null;

  return {
    debts,
    extra: amount(raw.extra ?? raw.extraMonthly),
    strategy: raw.strategy === "snowball" ? "snowball" : "avalanche",
    lump: { amount: amount(raw.lump?.amount), month: isMonth(raw.lump?.month) ? raw.lump.month : month },
    month: isMonth(raw.month) ? raw.month : month,
    log: (Array.isArray(raw.log) ? raw.log : [])
      .filter((e) => e && isMonth(e.month))
      .map((e) => ({ month: e.month, paid: amount(e.paid), interest: amount(e.interest), lump: amount(e.lump), before: cleanDebts(e.before) })),
  };
}

export const savePlan = (plan) => setItem(DEBT_PLAN_KEY, JSON.stringify({ version: 2, ...plan }));
export const deletePlan = () => removeItem(DEBT_PLAN_KEY);

export const owedOn = (debts) => debts.reduce((sum, d) => sum + d.balance, 0);

// The one-off payment as the engine wants it: which payment from now it joins.
export function lumpFor(plan) {
  const month = monthsBetween(plan.month, plan.lump.month) + 1;
  return plan.lump.amount > 0 && month >= 1 ? { amount: plan.lump.amount, month } : null;
}

// Debts cleared by ticking off payments, and the monthly payments they free up.
// That money stays in the plan and goes to the debts that are left.
export function clearedDebts(plan) {
  const had = new Set(plan.log.flatMap((e) => e.before.filter((d) => d.balance > 0).map((d) => d.id)));
  return plan.debts.filter((d) => d.balance <= 0 && had.has(d.id));
}
export const freedUp = (plan) => clearedDebts(plan).reduce((sum, d) => sum + d.minPayment, 0);

const inputs = (plan) => ({ debts: plan.debts, extraMonthly: plan.extra + freedUp(plan), strategy: plan.strategy, lump: lumpFor(plan) });

export const run = (plan, change = {}) => planPayoff(inputs({ ...plan, ...change }));
export const compare = (plan) => compareDebtStrategies(inputs(plan));

// Tick off the next payment: the debts move on by one month of the plan.
export function markPaid(plan) {
  const first = run(plan)?.schedule[0];
  if (!first) return plan;
  const lumpUsed = lumpFor(plan)?.month === 1;
  return {
    ...plan,
    debts: plan.debts.map((d) => (d.id in first.balances ? { ...d, balance: Math.round(first.balances[d.id] * 100) / 100 } : d)),
    lump: lumpUsed ? { ...plan.lump, amount: 0 } : plan.lump,
    month: addMonths(plan.month, 1),
    log: [
      ...plan.log,
      {
        month: plan.month,
        paid: Object.values(first.payments).reduce((a, b) => a + b, 0),
        interest: first.interest,
        lump: lumpUsed ? plan.lump.amount : 0,
        before: plan.debts,
      },
    ],
  };
}

export function undoPaid(plan) {
  const last = plan.log.at(-1);
  if (!last) return plan;
  const was = Object.fromEntries(last.before.map((d) => [d.id, d.balance]));
  return {
    ...plan,
    // Balances only, so a debt added or renamed since the tick stays.
    debts: plan.debts.map((d) => ({ ...d, balance: was[d.id] ?? d.balance })),
    lump: last.lump ? { amount: last.lump, month: last.month } : plan.lump,
    month: last.month,
    log: plan.log.slice(0, -1),
  };
}

// A name starting with = + - or @ would be read as a formula by a spreadsheet.
const cell = (value) => {
  const text = String(value);
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function planCsv(plan, result) {
  const money = (v) => Math.round((v || 0) * 100) / 100;
  const debts = plan.debts.filter((d) => d.balance > 0);
  const rows = [
    ["Month", ...debts.map((d) => `Pay: ${d.name || "Unnamed debt"}`), "Interest added", "Still owed"],
    ...result.schedule.map((s) => [
      monthName(addMonths(plan.month, s.month - 1), "short"),
      ...debts.map((d) => money(s.payments[d.id])),
      money(s.interest),
      money(s.owed),
    ]),
  ];
  return `\uFEFF${rows.map((r) => r.map(cell).join(",")).join("\r\n")}`;
}

// A reminder on the same day every month until the plan ends. It leaves
// amounts out, since they change as debts clear and calendars get shared.
export function planCalendar(plan, result, day, now = new Date()) {
  const first = `${plan.month.replace("-", "")}${pad(day)}`;
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FINAIW//Debt Payoff Planner//EN",
    "BEGIN:VEVENT",
    `UID:${stamp}-debt-plan@finaiw.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${first}`,
    `RRULE:FREQ=MONTHLY;COUNT=${result.months}`,
    "SUMMARY:Debt payment day",
    "DESCRIPTION:Open your plan to see what to pay this month and tick it off.",
    "URL:https://www.finaiw.com/debt-payoff-planner",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Debt payment day",
    "TRIGGER:PT9H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
