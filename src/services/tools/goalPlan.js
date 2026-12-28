import { getItem, removeItem, setItem } from "../../utils/safeStorage.js";
import { exampleAmount } from "../../utils/exampleAmounts.js";
import { GOALS, GOAL_BUDGET } from "../../data/toolExamples.js";
import { addContribution, getPersonalGoals, removeContribution } from "../personalGoals.js";
import { costAt, planGoals } from "./goalPlanEngine.js";
import { addMonths, isMonth, monthName, monthsBetween } from "./months.js";
import { monthlyReminder, toCsv } from "./planFiles.js";

// The Financial Goal Planner's saved plan. It lives only in this browser.
//
// plan: { goals: [{ id, name, target, saved, due, since, rate, inflation,
//         importance, color, linkedTo }], monthly, stepUp, order,
//         lump: { amount, month }, month, log: [{ month, deposits, lump }] }
//  - month: the next month to save in
//  - follow: `monthly` is whatever the budget has free for goals
//  - due: the month the money is needed
//  - since: the month `target` was entered, where its price rises start from
//  - linkedTo: the goal on the /goals page this one came from, if any
export const GOAL_PLAN_KEY = "finaiw-goal-optimizer";
export const MAX_GOALS = 10;
const OLD_RATES = { conservative: 5, moderate: 9, aggressive: 13 };

export function emptyPlan(month) {
  return { goals: [], monthly: 0, follow: false, stepUp: 0, order: "ontime", lump: { amount: 0, month }, month, log: [] };
}

export const newGoal = (month) => ({ name: "", target: 0, saved: 0, due: addMonths(month, 24), since: month, rate: 5, inflation: 0, importance: 2, linkedTo: null });

export function examplePlan(currency, month) {
  return {
    ...emptyPlan(month),
    goals: GOALS.map(({ months, ...g }, i) => ({
      ...newGoal(month),
      ...g,
      color: i,
      target: exampleAmount(g.target, currency),
      saved: exampleAmount(g.saved, currency),
      due: addMonths(month, months - 1),
    })),
    monthly: exampleAmount(GOAL_BUDGET, currency),
  };
}

export const goalName = (goal) => goal.name || "Unnamed goal";

const amount = (v, most = Infinity) => (Number.isFinite(Number(v)) ? Math.min(most, Math.max(0, Number(v))) : 0);

// Also reads plans saved by the first version of the planner, which kept a
// full date, importance from 1 to 5 and a named growth profile.
function cleanGoal(g, i, month, old) {
  const due = String(g.due ?? g.targetDate ?? "").slice(0, 7);
  const importance = Math.round(amount(g.importance, 5)) || 2;
  return {
    id: String(g.id ?? `g_${i}`),
    name: typeof g.name === "string" ? g.name : "",
    target: amount(g.target ?? g.targetAmount),
    saved: amount(g.saved ?? g.currentAmount),
    due: isMonth(due) ? due : addMonths(month, 24),
    since: isMonth(g.since) ? g.since : month,
    rate: old ? (OLD_RATES[g.riskProfile] ?? 5) : amount(g.rate, 30),
    inflation: amount(g.inflation, 30),
    importance: old ? (importance >= 5 ? 3 : importance >= 3 ? 2 : 1) : Math.min(3, importance),
    color: Number.isInteger(g.color) ? g.color : i,
    linkedTo: g.linkedTo ?? g.fromGoalId ?? null,
  };
}

export function loadPlan(month) {
  let raw;
  try {
    raw = JSON.parse(getItem(GOAL_PLAN_KEY));
  } catch {
    return null;
  }
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.goals)) return null;
  const old = raw.version !== 2;
  // The first version saved an empty plan for everyone who opened the page.
  if (old && raw.goals.length === 0) return null;
  return {
    goals: raw.goals.filter((g) => g && typeof g === "object").map((g, i) => cleanGoal(g, i, month, old)),
    monthly: amount(raw.monthly ?? raw.budget),
    follow: raw.follow === true,
    stepUp: amount(raw.stepUp, 50),
    order: raw.order === "important" ? "important" : "ontime",
    lump: { amount: amount(raw.lump?.amount), month: isMonth(raw.lump?.month) ? raw.lump.month : month },
    month: isMonth(raw.month) ? raw.month : month,
    log: (Array.isArray(raw.log) ? raw.log : [])
      .filter((e) => e && isMonth(e.month) && e.deposits && typeof e.deposits === "object")
      .map((e) => ({ month: e.month, lump: amount(e.lump), deposits: Object.fromEntries(Object.entries(e.deposits).map(([id, v]) => [id, amount(v)])) })),
  };
}

export const savePlan = (plan) => setItem(GOAL_PLAN_KEY, JSON.stringify({ version: 2, ...plan }));
export const deletePlan = () => removeItem(GOAL_PLAN_KEY);

// Goals on the /goals page can be saved into there too, so a linked goal
// always starts from the amount shown there.
export function syncLinked(plan) {
  const there = Object.fromEntries(getPersonalGoals().map((g) => [g.id, g]));
  return { ...plan, goals: plan.goals.map((g) => (there[g.linkedTo] ? { ...g, saved: amount(there[g.linkedTo].currentAmount) } : g)) };
}

export function importable(plan) {
  const have = new Set(plan.goals.map((g) => g.linkedTo).filter(Boolean));
  return getPersonalGoals().filter((g) => !g.completed && !have.has(g.id));
}

// Brings goals over from the /goals page. Ones already here take its amounts.
export function importGoals(plan, incoming, colorFor) {
  const byId = Object.fromEntries(incoming.map((g) => [g.id, g]));
  const goals = plan.goals.map((g) => (byId[g.linkedTo] ? { ...g, target: amount(byId[g.linkedTo].targetAmount), saved: amount(byId[g.linkedTo].currentAmount) } : g));
  const have = new Set(goals.map((g) => g.linkedTo));
  for (const g of incoming) {
    if (have.has(g.id) || goals.length >= MAX_GOALS) continue;
    const due = String(g.targetDate ?? "").slice(0, 7);
    const base = newGoal(plan.month);
    goals.push({
      ...base,
      id: `g_${g.id}`,
      name: g.title || "",
      target: amount(g.targetAmount),
      saved: amount(g.currentAmount),
      due: isMonth(due) ? due : base.due,
      color: colorFor(goals),
      linkedTo: g.id,
    });
  }
  return { ...plan, goals };
}

// What the goal costs in the plan's current month. Prices stop rising at its date.
export function targetNow(goal, month) {
  const months = Math.max(0, Math.min(monthsBetween(goal.since, month), monthsBetween(goal.since, goal.due)));
  return goal.target * (1 + goal.inflation / 100) ** (months / 12);
}

export function engineInputs(plan) {
  const lumpMonth = monthsBetween(plan.month, plan.lump.month) + 1;
  return {
    goals: plan.goals.map((g) => ({
      id: g.id,
      target: targetNow(g, plan.month),
      saved: g.saved,
      due: monthsBetween(plan.month, g.due) + 1,
      rate: g.rate,
      inflation: g.inflation,
      importance: g.importance,
    })),
    monthly: plan.monthly,
    stepUp: plan.stepUp,
    lump: plan.lump.amount > 0 && lumpMonth >= 1 ? { amount: plan.lump.amount, month: lumpMonth } : null,
  };
}

export const run = (plan, change = {}) => {
  const p = { ...plan, ...change };
  return planGoals({ ...engineInputs(p), order: p.order });
};

const noteFor = (month) => `Goal plan, ${monthName(month, "short")}`;

// Tick off the month's saving. Growth isn't added: it's a guess, and what
// was put in is a fact. Whole amounts, as people actually transfer. The month
// that completes a goal closes it, including its last month of growth.
export function markSaved(plan) {
  const result = run(plan);
  const first = result?.schedule[0];
  if (!first) return plan;
  const deposits = Object.fromEntries(
    engineInputs(plan)
      .goals.filter((g) => result.reached[g.id] !== 0)
      .map((g) => [g.id, result.reached[g.id] === 1 ? Math.max(0, Math.ceil(costAt(g, 1) - g.saved)) : Math.round(first.deposits[g.id] || 0)])
  );
  for (const g of plan.goals) if (g.linkedTo && deposits[g.id]) addContribution(g.linkedTo, deposits[g.id], noteFor(plan.month));
  const lumpUsed = engineInputs(plan).lump?.month === 1;
  return {
    ...plan,
    goals: plan.goals.map((g) => ({ ...g, saved: g.saved + (deposits[g.id] || 0) })),
    lump: lumpUsed ? { ...plan.lump, amount: 0 } : plan.lump,
    month: addMonths(plan.month, 1),
    log: [...plan.log, { month: plan.month, deposits, lump: lumpUsed ? plan.lump.amount : 0 }],
  };
}

export function undoSaved(plan) {
  const last = plan.log.at(-1);
  if (!last) return plan;
  for (const g of plan.goals) {
    if (!g.linkedTo || !last.deposits[g.id]) continue;
    const entries = getPersonalGoals().find((p) => p.id === g.linkedTo)?.contributions ?? [];
    const at = entries.findLastIndex((c) => c.note === noteFor(last.month) && c.amount === last.deposits[g.id]);
    if (at >= 0) removeContribution(g.linkedTo, at);
  }
  return {
    ...plan,
    goals: plan.goals.map((g) => ({ ...g, saved: Math.max(0, g.saved - (last.deposits[g.id] || 0)) })),
    lump: last.lump ? { amount: last.lump, month: last.month } : plan.lump,
    month: last.month,
    log: plan.log.slice(0, -1),
  };
}

export function planCsv(plan, result) {
  const money = (v) => Math.round((v || 0) * 100) / 100;
  const goals = plan.goals.filter((g) => g.target > 0);
  return toCsv([
    ["Month", ...goals.map((g) => `Save: ${goalName(g)}`), ...goals.map((g) => `Total: ${goalName(g)}`)],
    ...result.schedule.map((s) => [
      monthName(addMonths(plan.month, s.month - 1), "short"),
      ...goals.map((g) => money(s.deposits[g.id])),
      ...goals.map((g) => money(s.balances[g.id])),
    ]),
  ]);
}

export const planCalendar = (plan, result, day, now) =>
  monthlyReminder({
    month: plan.month,
    day,
    count: result.schedule.length,
    title: "Goal saving day",
    text: "Open your plan to see what to save this month and tick it off.",
    path: "/financial-goal-planner",
    now,
  });
