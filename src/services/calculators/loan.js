// Reducing-balance loan sums for the EMI calculator.

// A 0% loan makes the formula 0/0; its limit is simply the loan spread over
// the months.
function paymentOf(loan, rate, years) {
  const r = rate / 1200;
  const n = years * 12;
  const growth = Math.pow(1 + r, n);
  return r === 0 ? loan / n : (loan * r * growth) / (growth - 1);
}

// The fixed monthly payment, in whole units as lenders quote it.
export const emiOf = (loan, rate, years) => Math.round(paymentOf(loan, rate, years));

/**
 * The loan paid off month by month.
 *
 * monthly  extra paid on top of every EMI
 * yearly   extra paid once a year, with every 12th EMI
 * once     { amount, month }: one extra payment
 *
 * Runs on the exact payment, not the rounded EMI: at a high rate over many
 * years, half a unit a month would build up into a large last payment.
 */
export function repay({ loan, rate, years, monthly = 0, yearly = 0, once }) {
  const r = rate / 1200;
  const n = years * 12;
  const payment = paymentOf(loan, rate, years);
  const rows = [];
  let balance = loan;
  for (let month = 1; month <= n && balance > 0; month++) {
    const interest = balance * r;
    const owed = balance + interest;
    const extra = monthly + (month % 12 === 0 ? yearly : 0) + (once?.month === month ? once.amount : 0);
    // Under half a unit left isn't worth another month.
    const paid = month === n || owed - payment - extra < 0.5 ? owed : payment + extra;
    balance = owed - paid;
    rows.push({ month, interest, principal: paid - interest, paid, balance });
  }
  const interest = rows.reduce((sum, row) => sum + row.interest, 0);
  return { emi: Math.round(payment), rows, months: rows.length, interest, total: loan + interest };
}

export function byYear(rows) {
  const years = [];
  for (const row of rows) {
    const i = Math.ceil(row.month / 12) - 1;
    years[i] ??= { year: i + 1, interest: 0, principal: 0, balance: 0 };
    years[i].interest += row.interest;
    years[i].principal += row.principal;
    years[i].balance = row.balance;
  }
  return years;
}
