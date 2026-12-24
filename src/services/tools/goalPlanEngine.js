// Saving for several goals from one monthly amount, month by month.
//
// Each month every goal, in order, gets the level amount it needs to be ready
// by its date, until the month's money runs out. Money left after that goes to
// the first goal that can use it. When a goal is reached its share moves on to
// the others, which is why a plan can look short at the start and still finish
// on time.
//
// With goals in date order this wastes nothing: whenever the goals due by some
// date are only just affordable, they take every rupee until then. So if it
// can't make a set of dates, no other split of the same money can (growth
// aside). When the dates can't all be met, "ontime" keeps the most valuable
// set that can be (every must-have counts for more than any number of wants,
// and so on) and gives the rest the earliest dates that still work;
// "important" strictly takes the most important first.
//
// goal: { id, target, saved, due, rate, inflation, importance }
//   due         payments left up to and including the month it's needed in
//   rate        growth a year, %, on what's saved for it
//   inflation   how much its cost rises a year, %
//   importance  3 must have, 2 want, 1 nice to have
const MAX_MONTHS = 600; // 50 years
const TRY_ALL = 8; // up to this many goals, every combination is tried
const WORTH = { 3: 10000, 2: 100, 1: 1 };
const DONE = 0.5; // half a unit of money: rounding, not a shortfall

export const costAt = (goal, month) => goal.target * (1 + (goal.inflation || 0) / 100) ** (Math.max(goal.due, month, 0) / 12);

// What to save in `month` for this goal to be ready by its date, saving the
// same amount every month until then. Past the date: everything still missing.
function levelNeed(goal, balance, month) {
  const cost = costAt(goal, month);
  const left = goal.due - month + 1;
  const growth = 1 + (goal.rate || 0) / 1200;
  if (left <= 1) return Math.max(0, cost - balance * growth);
  const factor = growth === 1 ? left : (growth ** left - 1) / (growth - 1);
  return Math.max(0, (cost - balance * growth ** left) / factor);
}

const byDate = (a, b) => a.due - b.due || b.importance - a.importance;
const byImportance = (a, b) => b.importance - a.importance || a.due - b.due;

// `stopWhenLate`: give up at the first missed date (for testing a set of goals).
function simulate(ordered, { monthly, stepUp = 0, lump = null }, stopWhenLate = false) {
  const left = ordered.map((g) => ({ goal: g, balance: g.saved, growth: 1 + (g.rate || 0) / 1200 }));
  const schedule = [];
  const reached = {};
  let paidIn = 0;
  let grown = 0;

  const open = () => left.filter((x) => reached[x.goal.id] === undefined);
  for (const x of left) if (x.balance >= costAt(x.goal, 0) - DONE) reached[x.goal.id] = 0;

  while (open().length && schedule.length < MAX_MONTHS) {
    const month = schedule.length + 1;
    const saving = open();
    let money = monthly * (1 + stepUp / 100) ** Math.floor((month - 1) / 12) + (lump?.month === month ? lump.amount : 0);
    const deposits = {};
    const pay = (x, amount) => {
      const paid = Math.min(money, amount);
      if (paid <= 0) return;
      money -= paid;
      paidIn += paid;
      x.balance += paid;
      deposits[x.goal.id] = (deposits[x.goal.id] || 0) + paid;
    };

    const needs = saving.map((x) => levelNeed(x.goal, x.balance, month));
    for (const x of saving) {
      const added = x.balance * (x.growth - 1);
      x.balance += added;
      grown += added;
    }
    saving.forEach((x, i) => pay(x, needs[i]));
    for (const x of saving) if (money > 0.005) pay(x, costAt(x.goal, month) - x.balance);

    for (const x of saving) {
      if (x.balance >= costAt(x.goal, month) - DONE) reached[x.goal.id] = month;
      else if (stopWhenLate && month >= x.goal.due) return null;
    }
    schedule.push({
      month,
      deposits,
      spare: money,
      balances: Object.fromEntries(left.map((x) => [x.goal.id, x.balance])),
    });
  }
  return { schedule, reached, paidIn, grown };
}

const canMeet = (goals, money) => goals.every((g) => g.due >= 1 || g.saved >= costAt(g, 0) - DONE) && simulate([...goals].sort(byDate), money, true) !== null;

function bestSet(goals, money) {
  if (canMeet(goals, money)) return goals;
  const possible = goals.filter((g) => canMeet([g], money));

  if (possible.length > TRY_ALL) {
    // Too many to try every combination: take the most important, then the
    // cheapest, for as long as they still fit.
    const cost = (g) => costAt(g, g.due) - g.saved;
    return [...possible]
      .sort((a, b) => b.importance - a.importance || cost(a) - cost(b))
      .reduce((set, g) => (canMeet([...set, g], money) ? [...set, g] : set), []);
  }

  const sets = Array.from({ length: 2 ** possible.length }, (_, bits) => {
    const set = possible.filter((_g, i) => bits & (2 ** i));
    return { set, worth: set.reduce((sum, g) => sum + WORTH[g.importance], 0), cost: set.reduce((sum, g) => sum + costAt(g, g.due) - g.saved, 0) };
  }).sort((a, b) => b.worth - a.worth || a.cost - b.cost);
  return sets.find(({ set }) => canMeet(set, money)).set;
}

// Goals that can't make their date get the earliest one that keeps every date
// already promised, the most important choosing first.
function withEarliestDates(set, late, money) {
  const dated = [...set];
  const never = [];
  for (const goal of late) {
    const works = (due) => canMeet([...dated, { ...goal, due }], money);
    if (!works(MAX_MONTHS)) {
      never.push(goal);
      continue;
    }
    let low = Math.max(0, goal.due);
    let high = MAX_MONTHS;
    while (high - low > 1) {
      const mid = Math.floor((low + high) / 2);
      if (works(mid)) high = mid;
      else low = mid;
    }
    dated.push({ ...goal, due: high });
  }
  return [...dated.sort(byDate), ...never];
}

export function planGoals({ goals, order = "ontime", ...money }) {
  const active = goals.filter((g) => g.target > 0);
  if (!active.length) return null;

  let ordered = [...active].sort(byImportance);
  if (order === "ontime") {
    const set = bestSet(active, money);
    ordered = withEarliestDates(set, ordered.filter((g) => !set.includes(g)), money);
  }
  const { schedule, reached, paidIn, grown } = simulate(ordered, money);
  const onTime = active.filter((g) => reached[g.id] !== undefined && reached[g.id] <= Math.max(0, g.due)).map((g) => g.id);
  const all = active.every((g) => reached[g.id] !== undefined);
  return {
    schedule,
    reached, // { id: the payment that completes it }; missing if it never is
    onTime,
    allOnTime: onTime.length === active.length,
    months: all ? schedule.length : null,
    paidIn,
    grown,
  };
}

// The smallest whole number of `step`s for which `works` holds, or null.
function smallest(works, step, limit) {
  let high = 1;
  while (!works(high * step)) {
    high *= 2;
    if (high * step > limit) return null;
  }
  let low = 0;
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2);
    if (works(mid * step)) high = mid;
    else low = mid;
  }
  return high * step;
}

// The least to save each month to have every goal ready by its date. Null if
// no amount would do, because a date has already passed.
export function monthlyNeeded({ goals, step = 1, stepUp = 0, lump = null }) {
  const active = goals.filter((g) => g.target > 0);
  const total = active.reduce((sum, g) => sum + costAt(g, g.due), 0);
  if (!active.length || canMeet(active, { monthly: 0, stepUp, lump })) return 0;
  return smallest((monthly) => canMeet(active, { monthly, stepUp, lump }), step, total * 4 + step * 4);
}

// The most one goal can cost with every date still met, to the nearest `step`
// below. Null if the plan fails even without it.
export function affordableTarget({ goals, id, step = 1, ...money }) {
  const goal = goals.find((g) => g.id === id);
  const fits = (target) => canMeet(goals.filter((g) => g.target > 0).map((g) => (g.id === id ? { ...g, target } : g)), money);
  const steps = Math.floor(goal.target / step);
  if (!fits(step)) return null;
  let low = 1;
  let high = steps + 1;
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2);
    if (fits(mid * step)) low = mid;
    else high = mid;
  }
  return low * step;
}
