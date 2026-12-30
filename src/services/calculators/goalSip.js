import { growSip, sipInHistory } from "./sip";

const MAX_MONTHS = 600;
const CLOSE = 0.5; // half a unit of money: rounding, not a shortfall

/** What the goal costs `months` from now, if its price rises `inflation` percent a year. */
export const priceIn = ({ price, inflation }, months) => price * (1 + inflation / 100) ** (months / 12);

const grownBy = (rate, months) => (1 + rate / 1200) ** months;
// What 1 a month, raised `step` percent every year, grows to.
const perUnit = ({ rate, years, step }) => growSip({ monthly: 1, rate, years, step }).value;

/** The first year's monthly SIP that reaches the goal on time. 0 if what's saved is enough. */
export function neededFor(goal) {
  const { rate, years, saved } = goal;
  if (!(years > 0)) return 0;
  return Math.max(0, (priceIn(goal, years * 12) - saved * grownBy(rate, years * 12)) / perUnit(goal));
}

/** Month by month: { month, paid, invested, value }, with today's savings counted in. */
export function goalRows(goal, monthly) {
  const { rate, years, step, saved } = goal;
  return growSip({ monthly, rate, years, step }).rows.map((r) => ({ ...r, invested: r.invested + saved, value: r.value + saved * grownBy(rate, r.month) }));
}

/**
 * Ways to reach the goal on `amount` a month in the first year. Each is null
 * if it can't be done:
 *  - months  how long it takes, chasing the rising price
 *  - price   what the goal can cost (in today's price) and still be on time
 *  - step    the yearly raise, a whole percent, that keeps goal and date
 */
export function waysOn(goal, amount) {
  const { rate, years, saved, step } = goal;
  const r = rate / 1200;
  let months = null;
  let value = saved;
  if (value >= goal.price - CLOSE) months = 0;
  for (let m = 1; months === null && m <= MAX_MONTHS; m += 1) {
    value = (value + amount * (1 + step / 100) ** Math.floor((m - 1) / 12)) * (1 + r);
    if (value >= priceIn(goal, m) - CLOSE) months = m;
  }
  const reach = amount * perUnit(goal) + saved * grownBy(rate, years * 12);
  let raise = null;
  for (let s = Math.ceil(step); raise === null && s <= 50; s += 1) if (neededFor({ ...goal, step: s }) <= amount + 0.005) raise = s;
  return { months, price: reach / (1 + goal.inflation / 100) ** years, step: raise };
}

/** The monthly SIP if saving starts later but the date stays: [{ wait, needed }]. */
export function costOfWaiting(goal, waits = [0, 1, 2, 3, 5]) {
  const end = priceIn(goal, goal.years * 12);
  return waits
    .filter((wait) => wait < goal.years)
    .map((wait) => ({
      wait,
      // Waiting doesn't stop today's savings growing.
      needed: neededFor({ ...goal, years: goal.years - wait, price: end, inflation: 0, saved: goal.saved * grownBy(goal.rate, wait * 12) }),
    }));
}

/**
 * The plan in real US markets, once for every start year: what it ended with,
 * and the monthly SIP that would have been just enough. `sure(share)` is the
 * SIP that would have worked in at least that share of the start years.
 */
export function goalInHistory(goal, monthly) {
  const { years, step, saved } = goal;
  const target = priceIn(goal, years * 12);
  const unit = sipInHistory({ monthly: 1, years, step }).runs;
  const lump = sipInHistory({ years, amounts: Array(years).fill(0), start: saved }).runs;
  const runs = unit.map((u, i) => {
    const value = u.value * monthly + lump[i].value;
    return { start: u.start, end: u.end, invested: u.invested * monthly + saved, value, reached: value >= target - CLOSE, needed: Math.max(0, (target - lump[i].value) / u.value) };
  });
  const needs = runs.map((r) => r.needed).sort((a, b) => a - b);
  return { runs, target, reached: runs.filter((r) => r.reached).length, sure: (share) => needs[Math.ceil(share * needs.length) - 1] };
}
