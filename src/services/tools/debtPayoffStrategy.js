// Paying off several debts at once, month by month. The same amount goes out
// every month (every minimum plus the extra) until the last debt is gone:
// interest is added, each debt gets its minimum, and everything left goes to
// one target debt. Money a cleared debt no longer needs, including what's
// left over in the month it clears, moves on to the next target.
//
//  - avalanche: the target is the highest rate
//  - snowball:  the target is the smallest balance, picked again each time a
//               target is cleared
const MAX_MONTHS = 600; // 50 years: beyond this the plan never really ends
const CLEARED = 0.005;

const PICK = {
  avalanche: (a, b) => b.rate - a.rate || a.balance - b.balance,
  snowball: (a, b) => a.balance - b.balance || b.rate - a.rate,
};

// `lump` is one extra payment: { amount, month }, month 1 being the first.
// Each schedule row holds what was paid to, and is still owed on, every debt.
export function planPayoff({ debts, extraMonthly = 0, strategy = "avalanche", lump = null }) {
  const active = debts.filter((d) => d.balance > 0);
  if (active.length === 0) return null;

  const left = active.map((d) => ({ id: d.id, balance: d.balance, rate: d.rate || 0, min: d.minPayment || 0 }));
  const budget = left.reduce((sum, d) => sum + d.min, 0) + extraMonthly;
  const schedule = [];
  const payoffMonth = {};
  let totalInterest = 0;
  let target = null;

  while (left.some((d) => d.balance > 0) && schedule.length < MAX_MONTHS) {
    const month = schedule.length + 1;
    let money = budget + (lump && lump.month === month ? lump.amount : 0);
    let interest = 0;
    const payments = {};
    const pay = (d, amount) => {
      const paid = Math.min(amount, d.balance, money);
      if (paid <= 0) return;
      d.balance -= paid;
      money -= paid;
      payments[d.id] = (payments[d.id] || 0) + paid;
      if (d.balance <= CLEARED) {
        d.balance = 0;
        payoffMonth[d.id] = month;
      }
    };

    for (const d of left) {
      const added = (d.balance * d.rate) / 1200;
      d.balance += added;
      interest += added;
    }
    for (const d of left) pay(d, d.min);

    let firstTarget = null;
    while (money > CLEARED && left.some((d) => d.balance > 0)) {
      if (!target || target.balance <= 0) {
        target = left.filter((d) => d.balance > 0).sort(PICK[strategy])[0];
      }
      firstTarget ??= target.id;
      pay(target, money);
    }

    totalInterest += interest;
    schedule.push({
      month,
      interest,
      payments,
      target: firstTarget,
      balances: Object.fromEntries(left.map((d) => [d.id, d.balance])),
      owed: left.reduce((sum, d) => sum + d.balance, 0),
    });
  }

  const neverPaidOff = left.some((d) => d.balance > 0);
  return {
    months: neverPaidOff ? null : schedule.length,
    totalInterest: Math.round(totalInterest),
    payoffOrder: Object.keys(payoffMonth).sort((a, b) => payoffMonth[a] - payoffMonth[b]),
    payoffMonth,
    neverPaidOff,
    schedule,
    budget,
  };
}

export function compareDebtStrategies({ debts, extraMonthly, lump }) {
  const snowball = planPayoff({ debts, extraMonthly, lump, strategy: "snowball" });
  if (!snowball) return null;
  const avalanche = planPayoff({ debts, extraMonthly, lump, strategy: "avalanche" });
  const unfinished = snowball.neverPaidOff || avalanche.neverPaidOff;
  const active = debts.filter((d) => d.balance > 0);

  return {
    snowball,
    avalanche,
    interestSaved: unfinished ? null : snowball.totalInterest - avalanche.totalInterest,
    monthsSaved: unfinished ? null : snowball.months - avalanche.months,
    totalMinPayments: active.reduce((sum, d) => sum + (d.minPayment || 0), 0),
    totalBalance: active.reduce((sum, d) => sum + d.balance, 0),
  };
}

// The least extra a month that clears everything within `years`, rounded up
// to a multiple of `step`. `freed` is money already going out on top of the minimums. For someone whose payments don't cover the interest.
export function extraNeeded({ debts, strategy, freed = 0, years = 10, step = 1 }) {
  const enough = (n) => {
    const plan = planPayoff({ debts, strategy, extraMonthly: freed + n * step });
    return !plan || (plan.months !== null && plan.months <= years * 12);
  };
  let high = 1;
  while (!enough(high)) high *= 2;
  let low = 0;
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2);
    if (enough(mid)) high = mid;
    else low = mid;
  }
  return high * step;
}
