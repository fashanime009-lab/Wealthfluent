// The risk analyzer's working-out. Three limits on how much can go in
// shares: when the money is needed, what the visitor's finances can take, and
// how they behave in a fall. The lowest one decides. They are never averaged:
// a steady nerve doesn't make money needed next year safe in shares.
import { computeFinancialHealth } from "../../engine/financialProfile.js";
import { MARKET_YEARS } from "../../data/marketHistory.js";
import { isMonth } from "./months.js";
import { monthlyReminder } from "./planFiles.js";

export const ASSETS = [
  { key: "shares", label: "Shares", hint: "Shares and equity funds", color: 0 },
  { key: "bonds", label: "Bonds and deposits", hint: "Bonds, FDs, PPF, pension debt", color: 1 },
  { key: "gold", label: "Gold", hint: "Gold, gold funds and ETFs", color: 2 },
  { key: "cash", label: "Cash", hint: "Savings and money market funds", color: 3 },
];

// Example mixes, in percent.
export const LEVELS = [
  { id: "conservative", label: "Conservative", mix: { shares: 20, bonds: 60, gold: 10, cash: 10 } },
  { id: "moderate", label: "Moderate", mix: { shares: 40, bonds: 45, gold: 10, cash: 5 } },
  { id: "balanced", label: "Balanced", mix: { shares: 60, bonds: 30, gold: 7, cash: 3 } },
  { id: "growth", label: "Growth", mix: { shares: 75, bonds: 18, gold: 5, cash: 2 } },
  { id: "aggressive", label: "Aggressive", mix: { shares: 90, bonds: 5, gold: 3, cash: 2 } },
];

// ---- What real years did to a mix ----

const FIRST = MARKET_YEARS[0][0];
export const LAST_YEAR = MARKET_YEARS[MARKET_YEARS.length - 1][0];
export const YEARS_COUNT = MARKET_YEARS.length;
export const FIRST_YEAR = FIRST;

const returnIn = (mix, row) => ASSETS.reduce((sum, a, i) => sum + (mix[a.key] / 100) * row[i + 1], 0);

/** How a mix, put back to its shares every year, has done since 1928. */
export function historyOf(mix) {
  const returns = MARKET_YEARS.map((row) => returnIn(mix, row));
  let value = 1;
  let peak = 1;
  let deepest = 0;
  for (const r of returns) {
    value *= 1 + r / 100;
    peak = Math.max(peak, value);
    deepest = Math.min(deepest, value / peak - 1);
  }
  const worst = Math.min(...returns);
  return {
    average: (value ** (1 / returns.length) - 1) * 100,
    worst,
    worstYear: FIRST + returns.indexOf(worst),
    deepest: deepest * 100,
    losingYears: returns.filter((r) => r < 0).length,
  };
}

/** Of every stretch of n years in a row, how many ended below the start. */
export function lossesOver(mix, n) {
  const returns = MARKET_YEARS.map((row) => returnIn(mix, row));
  let lost = 0;
  const total = returns.length - n + 1;
  for (let i = 0; i < total; i += 1) {
    if (returns.slice(i, i + n).reduce((v, r) => v * (1 + r / 100), 1) < 1) lost += 1;
  }
  return { lost, total };
}

export const LEVEL_HISTORY = LEVELS.map((l) => historyOf(l.mix));

export const ERAS = [
  { id: "2008", label: "2008 crisis", from: 2008, to: 2013, about: "Banks failed and share prices fell by more than a third in a year." },
  { id: "2000", label: "2000 dot-com", from: 2000, to: 2007, about: "Shares fell three years in a row." },
  { id: "2022", label: "2022 rate rises", from: 2022, to: LAST_YEAR, about: "Shares and bonds fell together, so careful mixes were hit too." },
  { id: "1973", label: "1973 oil shock", from: 1973, to: 1978, about: "Oil prices jumped and shares fell two years running." },
  { id: "1929", label: "1929 crash", from: 1929, to: 1936, about: "The worst on record: four falling years in a row." },
];

/** Year by year: [{ year, value, change, parts }], where [0] is the start. */
export function replay({ mix, amount, from, to }) {
  const parts = (value) => Object.fromEntries(ASSETS.map((a) => [a.key, (value * mix[a.key]) / 100]));
  const list = [{ year: from - 1, value: amount, change: 0, parts: parts(amount) }];
  for (const row of MARKET_YEARS) {
    if (row[0] < from || row[0] > to) continue;
    const change = returnIn(mix, row);
    const value = list[list.length - 1].value * (1 + change / 100);
    list.push({ year: row[0], value, change, parts: parts(value) });
  }
  return list;
}

// ---- The crash test: US shares, 1998 to 2006, not named until the end ----

export const RIDE = { from: 1998, to: 2006, stops: [2001, 2002] };
export const CHOICES = [
  { key: "sell", label: "Sell everything", level: 0 },
  { key: "half", label: "Sell half", level: 1 },
  { key: "hold", label: "Do nothing", level: 3 },
  { key: "buy", label: "Buy more", level: 4 },
];
const EXTRA = 0.2; // what "buy more" adds, as a share of the starting amount

/** The ride with the visitor's choices: [{ year, shares, cash, value, paid }]. */
export function rideWith(amount, choices) {
  const list = [{ year: RIDE.from - 1, shares: amount, cash: 0, value: amount, paid: amount }];
  for (const row of MARKET_YEARS) {
    if (row[0] < RIDE.from || row[0] > RIDE.to) continue;
    const last = list[list.length - 1];
    let shares = last.shares;
    let cash = last.cash;
    let paid = last.paid;
    const choice = choices[RIDE.stops.indexOf(row[0] - 1)];
    if (choice === "sell") [shares, cash] = [0, cash + shares];
    if (choice === "half") [shares, cash] = [shares / 2, cash + shares / 2];
    if (choice === "buy") [shares, paid] = [shares + amount * EXTRA, paid + amount * EXTRA];
    shares *= 1 + row[1] / 100;
    cash *= 1 + row[4] / 100;
    list.push({ year: row[0], shares, cash, value: shares + cash, paid });
  }
  return list;
}

// "do nothing both times", "sell half, then buy more"
export function choicesText(choices) {
  const [first, second] = choices.map((c) => CHOICES.find((o) => o.key === c).label.toLowerCase());
  if (!second) return first;
  return first === second ? `${first} both times` : `${first}, then ${second}`;
}

// Selling everything ends the test: there's nothing left to decide.
export const rideDone = (choices) => choices[0] === "sell" || choices.length === RIDE.stops.length;

// ---- The three limits ----

export const QUESTIONS = [
  {
    key: "horizon",
    ask: "When will you need most of this money?",
    options: ["Under 3 years", "3 to 5 years", "5 to 10 years", "10 to 15 years", "Over 15 years"],
  },
  {
    key: "cushion",
    ask: "How long could you live on cash alone?",
    options: ["Under a month", "1 to 3 months", "3 to 6 months", "Over 6 months"],
  },
  { key: "income", ask: "How steady is your income?", options: ["Up and down", "Steady"] },
  { key: "people", ask: "Are you the main earner for others?", options: ["Yes", "No"] },
  {
    key: "loss",
    ask: "What's the most you could lose in one year without selling?",
    options: ["Almost nothing", "15%", "25%", "30%", "35%", "45% or more"],
  },
];
export const LOSSES = [5, 15, 25, 30, 35, 45];
const CUSHION_LEVELS = [0, 1, 3, 4];
const HEALTH_LEVELS = [0, 30, 50, 68, 84]; // the health score each level asks for

const answered = (answers, key) => Number.isInteger(answers[key]);
export const leftToAnswer = (answers) => QUESTIONS.filter((q) => !answered(answers, q.key)).length;
export const isComplete = (answers) => leftToAnswer(answers) === 0 && rideDone(answers.choices);

// The highest level whose worst real year was no worse than this.
const lossLevel = (percent) => Math.max(0, LEVEL_HISTORY.filter((h) => -h.worst <= percent).length - 1);

/**
 * profile is the visitor's saved health checkup, or null.
 * Returns { time, money, nerve, health, final, decides: [keys] }, levels 0 to 4.
 */
export function limits(answers, profile) {
  const health = profile && profile.monthlyIncome > 0 && profile.monthlyExpenses > 0 ? computeFinancialHealth(profile).score : null;
  const time = answers.horizon;
  let money = CUSHION_LEVELS[answers.cushion] - (answers.income === 0 ? 1 : 0) - (answers.people === 0 ? 1 : 0);
  if (health !== null) money = Math.min(money, HEALTH_LEVELS.filter((min) => health >= min).length - 1);
  money = Math.max(0, money);
  const ride = Math.min(...answers.choices.map((c) => CHOICES.find((o) => o.key === c).level));
  const nerve = Math.min(ride, lossLevel(LOSSES[answers.loss]));
  const final = Math.min(time, money, nerve);
  const all = { time, money, nerve };
  return { ...all, ride, health, final, decides: Object.keys(all).filter((k) => all[k] === final) };
}

/** What's owned against a mix: each asset's percent, and the gap in money. */
export function compare(holdings, mix) {
  const total = ASSETS.reduce((sum, a) => sum + holdings[a.key], 0);
  if (!(total > 0)) return null;
  const rows = ASSETS.map((a) => {
    const percent = (holdings[a.key] / total) * 100;
    return { ...a, percent, target: mix[a.key], gap: holdings[a.key] - (total * mix[a.key]) / 100 };
  });
  return { total, rows, own: Object.fromEntries(rows.map((r) => [r.key, r.percent])) };
}

// ---- What the visitor's budget says they own ----

const totalOf = (holdings) => ASSETS.reduce((sum, a) => sum + holdings[a.key], 0);

/** Puts these holdings in the test, and tests that amount of money. */
export const withHoldings = (test, holdings) => ({ ...test, holdings, amount: totalOf(holdings), linked: true });

/** Keeps a linked test, or one with nothing entered, in step with the budget. */
export function syncHoldings(test, holdings) {
  const had = totalOf(test.holdings);
  if (!holdings || (!test.linked && had > 0)) return test;
  return { ...withHoldings(test, holdings), amount: test.linked && test.amount !== had ? test.amount : totalOf(holdings) };
}

/** What a year like 2008 did to one kind of holding, in percent. */
export const CRASH_YEAR = 2008;
const crash = MARKET_YEARS.find((row) => row[0] === CRASH_YEAR);
export const crashOn = (asset) => crash[ASSETS.findIndex((a) => a.key === asset) + 1];

// ---- Saving ----

export const RISK_KEY = "finaiw-risk-test";
export const NO_HOLDINGS = { shares: 0, bonds: 0, gold: 0, cash: 0 };
export const blankTest = (amount) => ({ amount, answers: { choices: [] }, holdings: NO_HOLDINGS, linked: false, month: null });

const money = (v) => (Number.isFinite(Number(v)) ? Math.min(1e12, Math.max(0, Number(v))) : 0);

export function loadTest() {
  try {
    const saved = JSON.parse(localStorage.getItem(RISK_KEY));
    if (!saved || typeof saved !== "object" || !saved.answers) return null;
    const answers = { choices: [] };
    for (const q of QUESTIONS) {
      const v = saved.answers[q.key];
      if (Number.isInteger(v) && v >= 0 && v < q.options.length) answers[q.key] = v;
    }
    if (Array.isArray(saved.answers.choices)) {
      const choices = saved.answers.choices.slice(0, RIDE.stops.length);
      if (choices.every((c) => CHOICES.some((o) => o.key === c))) answers.choices = choices;
    }
    // A test left halfway through the ride starts the ride again.
    if (!rideDone(answers.choices)) answers.choices = [];
    return {
      amount: money(saved.amount),
      answers,
      holdings: Object.fromEntries(ASSETS.map((a) => [a.key, money(saved.holdings?.[a.key])])),
      linked: saved.linked === true,
      month: isMonth(saved.month) ? saved.month : null,
    };
  } catch {
    return null;
  }
}

export function saveTest(test) {
  try {
    localStorage.setItem(RISK_KEY, JSON.stringify(test));
    return true;
  } catch {
    return false;
  }
}

export function deleteTest() {
  try {
    localStorage.removeItem(RISK_KEY);
  } catch {
    // Storage is blocked, so nothing was saved.
  }
}

export const yearlyReminder = (month, now) =>
  monthlyReminder({
    month,
    day: 1,
    count: 5,
    every: 12,
    title: "Check my investment mix",
    text: "Update what you own and see whether it has drifted from your limit. Your answers are saved in the browser you used.",
    path: "/investment-risk-analyzer",
    now,
  });
