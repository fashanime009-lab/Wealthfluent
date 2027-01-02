// When is half of a loan really repaid? Everything here is a share of the
// loan, so the answers hold for any amount in any currency.

const LONGEST = 100 * 12;

/**
 * Pays a loan of 1 down month by month.
 *
 * yearlyEmis  extra EMIs paid with every 12th payment
 * more        extra paid every month, as a share of the EMI (0.1 = 10%)
 * rise        { after, points }: the rate goes up after that many months and
 *             the EMI stays the same, which is what many lenders do
 *
 * `half` is the first month in which half the loan or less is left. Both
 * `half` and `months` are null when the EMI no longer covers the interest.
 */
export function payDown({ rate, years, yearlyEmis = 0, more = 0, rise }) {
  const n = years * 12;
  const r = rate / 1200;
  const emi = r === 0 ? 1 / n : r / (1 - Math.pow(1 + r, -n));
  const left = [1];
  let interest = 0;
  let half = null;
  for (let month = 1; month <= LONGEST; month++) {
    const now = rise && month > rise.after ? (rate + rise.points) / 1200 : r;
    const owed = left[month - 1] * (1 + now);
    const due = emi * (1 + more + (month % 12 === 0 ? yearlyEmis : 0));
    interest += left[month - 1] * now;
    const balance = owed - due < 1e-9 ? 0 : owed - due;
    left.push(balance);
    if (half === null && balance <= 0.5 + 1e-9) half = month;
    if (balance === 0) return { emi, left, interest, half, months: month };
  }
  return { emi, left, interest, half: null, months: null };
}

// 166 -> "13 years 10 months"
export function inYears(months) {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const part = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
  if (!y) return part(m, "month");
  return m ? `${part(y, "year")} ${part(m, "month")}` : part(y, "year");
}
