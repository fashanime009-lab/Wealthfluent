import { MARKET_YEARS, US_INFLATION } from "@/data/marketHistory";

/**
 * A whole life of retirement money, month by month: saving until `retireAge`,
 * then spending until `lastAge`. Amounts go in and come out at the start of
 * each month.
 *
 * spending, pension  a month, in today's prices; both rise with `inflation`
 * step               how much the monthly investment is raised each year, %
 * rate, rateAfter    return a year before and after retiring, %
 */
export function planRetirement({ age, retireAge, lastAge, saved, monthly, step = 0, spending, pension = 0, rate, rateAfter, inflation }) {
  const yearsToGo = Math.max(0, retireAge - age);
  const yearsRetired = Math.max(0, lastAge - Math.max(age, retireAge));
  const prices = (years) => (1 + inflation / 100) ** years;
  const grow = 1 + rate / 1200;
  const growAfter = 1 + rateAfter / 1200;
  const gap = Math.max(0, spending - pension);

  const rows = [];
  let value = saved;
  let invested = saved;
  for (let y = 0; y < yearsToGo; y += 1) {
    const paid = monthly * (1 + step / 100) ** y;
    for (let m = 0; m < 12; m += 1) value = (value + paid) * grow;
    invested += paid * 12;
    rows.push({ age: age + y + 1, retired: false, moved: paid * 12, value, today: value / prices(y + 1) });
  }
  const corpus = value;

  // What the pot has to be on the day of retiring for the last month's money
  // to be the last of it.
  let needed = 0;
  for (let y = yearsRetired - 1; y >= 0; y -= 1) {
    const out = gap * prices(yearsToGo + y);
    for (let m = 0; m < 12; m += 1) needed = needed / growAfter + out;
  }

  // Months the money covers in full. A pot of exactly `needed` counts.
  let lasted = 0;
  let empty = false;
  for (let y = 0; y < yearsRetired; y += 1) {
    const out = gap * prices(yearsToGo + y);
    let taken = 0;
    for (let m = 0; m < 12; m += 1) {
      if (!empty && value + corpus * 1e-9 >= out) {
        value = Math.max(0, value - out) * growAfter;
        taken += out;
        lasted += 1;
      } else if (!empty) {
        taken += value;
        value = 0;
        empty = true;
      }
    }
    rows.push({ age: age + yearsToGo + y + 1, retired: true, moved: -taken, value, today: value / prices(yearsToGo + y + 1) });
  }

  const from = age + yearsToGo;
  return {
    rows,
    corpus,
    invested,
    corpusToday: corpus / prices(yearsToGo),
    needed,
    spendingThen: spending * prices(yearsToGo),
    from,
    yearsRetired,
    lasts: !empty,
    lastsUntil: from + lasted / 12,
  };
}

// The pot is a straight line in the monthly amount, and the pot needed is one
// in the spending, so both can be solved for exactly.
export function monthlyNeeded(inputs) {
  if (inputs.retireAge <= inputs.age) return null;
  const { needed } = planRetirement(inputs);
  const fromSaved = planRetirement({ ...inputs, monthly: 0 }).corpus;
  const perUnit = planRetirement({ ...inputs, saved: 0, monthly: 1 }).corpus;
  return Math.max(0, (needed - fromSaved) / perUnit);
}

export function mostSpending(inputs) {
  const { corpus } = planRetirement(inputs);
  const perUnit = planRetirement({ ...inputs, spending: 1, pension: 0 }).needed;
  return perUnit > 0 ? inputs.pension + corpus / perUnit : null;
}

/** The earliest age to retire at for the money to last, or null. */
export function earliestRetirement(inputs) {
  for (let retireAge = inputs.age; retireAge < inputs.lastAge; retireAge += 1) {
    if (planRetirement({ ...inputs, retireAge }).lasts) return retireAge;
  }
  return null;
}

/**
 * The same retirement started in every year since 1928, on what US shares and
 * bonds really returned and what prices really did. In today's money: `pot` on
 * the first day, `gap` taken every month, `shares` percent kept in shares.
 */
export function retireInHistory({ pot, gap, years, shares }) {
  const runs = [];
  for (let s = 0; years > 0 && s + years <= MARKET_YEARS.length; s += 1) {
    let value = pot;
    let months = 0;
    let empty = false;
    for (let y = 0; y < years && !empty; y += 1) {
      const [, stock, bond] = MARKET_YEARS[s + y];
      const mix = (shares * stock + (100 - shares) * bond) / 100;
      const grow = ((1 + mix / 100) / (1 + US_INFLATION[s + y] / 100)) ** (1 / 12);
      for (let m = 0; m < 12 && !empty; m += 1) {
        if (value + pot * 1e-9 >= gap) {
          value = Math.max(0, value - gap) * grow;
          months += 1;
        } else empty = true;
      }
    }
    runs.push({ start: MARKET_YEARS[s][0], months, lasted: !empty, left: empty ? 0 : value });
  }
  return { runs, lasted: runs.filter((r) => r.lasted).length };
}
