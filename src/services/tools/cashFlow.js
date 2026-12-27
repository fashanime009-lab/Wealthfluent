// The Money Calendar day by day: what's due, what's left in the account, and
// how much is free until payday. Dates are "YYYY-MM-DD".
import { dateOf, dayIn, daysIn, examplePlan as exampleEntries, fallsIn } from "./moneyCalendar.js";

const DAY = 864e5;
export const addDays = (date, n) => new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
export const localDate = (d = new Date()) => dateOf(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, d.getDate());
export const dayName = (date, options = { weekday: "short", day: "numeric", month: "long" }) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
export const paidKey = (entry, date) => `${entry.id}@${date}`;

const YEAR = 365;
const STALE = 31; // days after which a balance is too old to carry forward

/** What's due on one date. Only entries with a fixed day. */
export function dueOn(plan, date) {
  const month = date.slice(0, 7);
  const day = Number(date.slice(8));
  return plan.entries.filter((e) => e.amount > 0 && e.day > 0 && fallsIn(e, month) && dayIn(e, month) === day).map((e) => ({ ...e, due: date, paidOn: plan.paid[paidKey(e, date)] ?? null }));
}

// The same, with careful guesses for what has no fixed day: a bill on the
// 1st, and pay on the last day. Monthly spending without a day is spread out.
function movesOn(plan, date) {
  const month = date.slice(0, 7);
  const day = Number(date.slice(8));
  const loose = plan.entries.filter((e) => e.amount > 0 && e.day === 0 && fallsIn(e, month));
  const guessed = loose.filter((e) => (e.kind === "in" ? day === daysIn(month) : e.every !== 1 && day === 1)).map((e) => ({ ...e, due: date, paidOn: null }));
  const everyday = loose.filter((e) => e.kind !== "in" && e.every === 1).reduce((sum, e) => sum + e.amount, 0) / daysIn(month);
  return { items: [...dueOn(plan, date), ...guessed], everyday };
}

export const isStale = (plan, today) => Boolean(plan.balance) && daysBetween(plan.balance.on, today) > STALE;

/**
 * The account from the day the visitor gave its balance to a year from today:
 * [{ date, items, everyday, balance }], each balance at the end of the day.
 * Bills are taken as paid on their day. One ticked off on or before the
 * balance's date is already out of it, and one ticked off early since then
 * left on the day it was ticked. Bigger bills use the pot first.
 */
export function walk(plan, today) {
  if (!plan.balance || isStale(plan, today) || plan.balance.on > today) return null;
  let { amount: balance, on } = plan.balance;
  let pot = plan.pot;
  const last = daysBetween(on, today) + YEAR;
  const early = {};
  for (const [key, paidOn] of Object.entries(plan.paid)) {
    const due = key.split("@").at(-1);
    const entry = paidOn > on && paidOn < due && dueOn(plan, due).find((e) => paidKey(e, due) === key);
    if (entry) (early[paidOn] ??= []).push(entry);
  }
  return Array.from({ length: last + 1 }, (_, i) => {
    const date = addDays(on, i);
    const { items, everyday } = movesOn(plan, date);
    const moves = [...items.filter((e) => !e.paidOn || (e.paidOn > on && e.paidOn >= date)), ...(early[date] ?? [])]
      .map((e) => {
        if (e.kind === "in") return { ...e, net: e.amount };
        const fromPot = e.every === 1 ? 0 : Math.min(pot, e.amount);
        pot -= fromPot;
        return { ...e, net: fromPot - e.amount };
      });
    balance += moves.reduce((sum, e) => sum + e.net, 0) - everyday;
    return { date, items: moves, everyday, balance };
  });
}

/** Everything the page says about today. Null parts are things we can't know yet. */
export function outlook(plan, today) {
  const next = nextDue(plan, today);
  const days = walk(plan, today);
  if (!days) return { next, days: null };
  const at = daysBetween(plan.balance.on, today);
  const ahead = days.slice(at);
  // What was ticked off today has already moved.
  const done = (e) => at > 0 && Boolean(e.paidOn) && e.paidOn <= today;
  const net = (items) => items.reduce((sum, e) => sum + e.net, 0);
  const now = (at === 0 ? plan.balance.amount : days[at - 1].balance) + net(ahead[0].items.filter(done));
  const payday = ahead.slice(1, 63).find((d) => d.items.some((e) => e.kind === "in"))?.date ?? null;
  const until = payday ?? addDays(today, 30);
  const stretch = ahead.slice(0, daysBetween(today, until));
  const bills = -stretch.reduce((sum, d) => sum + net(d.items.filter((e) => !done(e))), 0);
  return {
    next,
    days: ahead,
    now,
    payday,
    until,
    count: stretch.length,
    bills,
    free: now - bills,
    everyday: stretch.reduce((sum, d) => sum + d.everyday, 0),
    lowest: ahead.reduce((low, d) => (d.balance < low.balance - 0.005 ? d : low)),
    short: ahead.find((d) => d.balance < -0.5) ?? null,
  };
}

/** The next thing to pay that isn't ticked off, today included. */
export function nextDue(plan, today) {
  for (let i = 0; i <= YEAR; i += 1) {
    const date = addDays(today, i);
    const items = dueOn(plan, date).filter((e) => e.kind !== "in" && !e.paidOn);
    if (items.length) return { date, in: i, items };
  }
  return null;
}

/** Ticks something off or on again, forgetting ticks over 100 days old. */
export function togglePaid(plan, entry, date, today) {
  const key = paidKey(entry, date);
  const kept = Object.fromEntries(Object.entries(plan.paid).filter(([k]) => k !== key && daysBetween(k.split("@").at(-1), today) < 100));
  return { ...plan, paid: plan.paid[key] ? kept : { ...kept, [key]: today } };
}

/** The example, with an account that fits the day of the month it's seen on. */
export function exampleCalendar(currency, today) {
  const plan = exampleEntries(currency, today.slice(0, 7));
  const start = `${today.slice(0, 7)}-01`;
  const pay = plan.entries.find((e) => e.kind === "in").amount;
  const from = { ...plan, balance: { amount: Math.round(pay * 0.12), on: start } };
  const before = daysBetween(start, today);
  const amount = before === 0 ? from.balance.amount : walk(from, today)[before - 1].balance;
  return { ...plan, balance: { amount: Math.round(amount), on: today } };
}
