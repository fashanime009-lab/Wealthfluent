// The loan the About page opens up, and the two ways it is worked out there.
// The 3D calculator on that page has this example's figures built in
// (finaiw-3d-animation/scripts/about_scene.py), so re-render it if they change.
export const CHECK_EXAMPLE = { loan: 1000000, rate: 9, years: 20 };

// `off` pays that share more or less than the formula says (0.01 is 1% more),
// so people can see the check fail when the payment is wrong.
export function checkLoan({ loan, rate, years }, off = 0) {
  const r = rate / 1200;
  const n = years * 12;
  const growth = Math.pow(1 + r, n);

  // 1. The formula our loan calculators use.
  const payment = (loan * r * growth) / (growth - 1);
  const paid = payment * (1 + off);

  // 2. No formula: add a month's interest, take off the payment, repeat.
  // If the formula is right, exactly nothing is left after the last month.
  let left = loan;
  let interest = 0;
  const rows = [];
  for (let month = 1; month <= n; month++) {
    const added = left * r;
    left = left + added - paid;
    interest += added;
    rows.push({ month, added, left });
  }
  return { r, n, payment, paid, left, interest, rows };
}
