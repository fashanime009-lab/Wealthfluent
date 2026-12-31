// The Wealth Age ("financial age") maths, shared by the Wealth Age
// Calculator (/wealth-age-calculator and the guide pages that embed it) and
// the home page's "Where do you stand?" tool, so both always give the same
// answer for the same numbers.
//
// A motivational yardstick, not an actuarial measure: start from your real
// age, then move it down for a high savings rate or a net worth of at least
// a year's income, and up for a low savings rate or negative net worth.
export function calculateWealthAge({ age, monthlyIncome, monthlySavings, investments, debt, monthlyExpenses }) {
  const savingsRate = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;

  const netWorth = investments - debt;
  const annualIncome = monthlyIncome * 12;
  const annualExpenses = monthlyExpenses * 12;
  // Falls back to annual expenses when there's no income to measure
  // against — a retiree drawing down savings has 0 income but a very
  // real annual spend, and "net worth covers a year of spending" is
  // still a meaningful yardstick in that case.
  const annualBasis = annualIncome > 0 ? annualIncome : annualExpenses;

  let wealthAge = age;

  if (savingsRate >= 40) wealthAge -= 8;
  else if (savingsRate >= 30) wealthAge -= 5;
  else if (savingsRate >= 20) wealthAge -= 2;
  else wealthAge += 3;

  // Net-worth bonus: net worth at least 1x the annual basis above.
  // Guarded against a 0 basis — without it, any non-negative net worth
  // would trivially clear a threshold of 0, which isn't a meaningful
  // "ahead" signal.
  if (annualBasis > 0 && netWorth >= annualBasis) wealthAge -= 5;
  if (netWorth < 0) wealthAge += 5;

  wealthAge = Math.max(1, wealthAge);

  // Wealth score's net-worth term: net worth as a share of the annual
  // basis, capped at +20 so it can't dominate the score on its own. With
  // both income and expenses at 0 there's nothing to measure net worth
  // against, so the term is skipped entirely (not treated as 0 or
  // Infinity) and a short note explains why.
  let incomeRelativeNote = null;
  let netWorthScoreTerm;
  if (annualBasis > 0) {
    netWorthScoreTerm = Math.min(20, (netWorth / annualBasis) * 20);
  } else {
    netWorthScoreTerm = 0;
    incomeRelativeNote = "Enter your monthly income or expenses to include net worth in your wealth score.";
  }

  const wealthScore = Math.max(1, Math.min(100, Math.round(savingsRate + netWorthScoreTerm)));

  let personality;
  if (wealthScore >= 80) personality = "Wealth Accelerator";
  else if (wealthScore >= 60) personality = "Growth Builder";
  else if (wealthScore >= 40) personality = "Smart Saver";
  else personality = "Financial Explorer";

  let status = "Average";
  if (wealthAge < age) status = "Ahead For Your Age";
  if (wealthAge > age) status = "Needs Improvement";

  return { savingsRate, netWorth, wealthAge, wealthScore, personality, status, incomeRelativeNote };
}

const BANDS = [
  { from: 40, years: -8 },
  { from: 30, years: -5 },
  { from: 20, years: -2 },
  { from: -Infinity, years: 3 },
];
const bandOf = (rate) => BANDS.find((b) => rate >= b.from);
// What net worth is measured against: a year's income, or a year's spending
// when there's no income.
const yearOf = ({ monthlyIncome, monthlyExpenses }) => (monthlyIncome > 0 ? monthlyIncome : monthlyExpenses) * 12;

/** The two adjustments behind a wealth age, in years. Below zero is younger. */
export function wealthAgeParts(inputs) {
  const { savingsRate, netWorth } = calculateWealthAge(inputs);
  const year = yearOf(inputs);
  return { savings: bandOf(savingsRate).years, worth: netWorth < 0 ? 5 : year > 0 && netWorth >= year ? -5 : 0, year };
}

/**
 * What would lower the wealth age, each by itself:
 *  - { key: "save", rate, amount, more, years }  save `amount` a month
 *  - { key: "debt", amount, years }              net worth back to zero
 *  - { key: "worth", amount, months, years }     net worth up to a year's income;
 *    `months` at today's saving with no growth, or null when nothing is saved
 */
export function waysToLower(inputs) {
  const now = calculateWealthAge(inputs);
  const steps = [];
  const add = (step, change) => {
    const years = now.wealthAge - calculateWealthAge({ ...inputs, ...change }).wealthAge;
    if (years > 0) steps.push({ ...step, years, change });
  };
  const next = [20, 30, 40].find((rate) => now.savingsRate < rate);
  if (next && inputs.monthlyIncome > 0) {
    const amount = Math.ceil((inputs.monthlyIncome * next) / 100);
    add({ key: "save", rate: next, amount, more: amount - inputs.monthlySavings }, { monthlySavings: amount });
  }
  if (now.netWorth < 0) add({ key: "debt", amount: -now.netWorth }, { debt: inputs.investments });
  const year = yearOf(inputs);
  if (year > 0 && now.netWorth < year) {
    const amount = year - now.netWorth;
    add({ key: "worth", amount, months: inputs.monthlySavings > 0 ? Math.ceil(amount / inputs.monthlySavings) : null }, { investments: inputs.investments + amount });
  }
  return steps;
}
