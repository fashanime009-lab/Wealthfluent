// Worked examples and starting values are written once, in rupees, and shown
// in the visitor's currency at a round scale rather than an exchange rate.
// An exact conversion gives odd amounts ("$52 a month", "$83,200 home"); a
// round one keeps them natural and matches the hand-picked calculator
// defaults (₹5,000 a month is $500 — see data/calculatorDefaults.js). Every
// amount in an example is scaled alike, so its sums and percentages hold.
//
// Not for facts: a legal limit or a real price in India must stay in rupees,
// and comparing someone's money across countries needs a real exchange rate
// (USD_CONVERSION_RATES).
const SCALE = { INR: 1, JPY: 5 };
const DEFAULT_SCALE = 0.1;

export function exampleAmount(rupees, currency) {
  return Math.round(rupees * (SCALE[currency] ?? DEFAULT_SCALE));
}

// What investing a fixed amount regularly is called locally.
export function costAveraging(currency) {
  if (currency === "INR") return "rupee-cost averaging";
  if (currency === "GBP") return "pound-cost averaging";
  return "dollar-cost averaging";
}
