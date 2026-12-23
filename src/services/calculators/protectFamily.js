// The maths behind the "Protect your family" course. Indian insurance, so
// everything is in rupees. Premiums and returns are round examples.

export const COVER = 1000000;
export const BILL = 400000;
export const hospitalBill = (coPayPct) => {
  const youPay = (BILL * coPayPct) / 100;
  return { youPay, insurerPays: BILL - youPay };
};

// IRDAI's health insurance FAQ: no waiting period can be longer than this.
export const MAX_WAIT_MONTHS = 36;

// The same yearly amount spent two ways for the same number of years: a plan
// that mixes insurance and savings, or term insurance with the rest invested.
export const TWO_WAYS = { yearly: 50000, years: 20, planReturn: 5, planCover: 500000, termPremium: 12000, termCover: 10000000 };
const grow = (yearly, pct, years) => {
  let total = 0;
  for (let i = 0; i < years; i++) total = (total + yearly) * (1 + pct / 100);
  return total;
};
export function planOrTerm(investReturn) {
  const { yearly, years, planReturn, termPremium } = TWO_WAYS;
  return { plan: grow(yearly, planReturn, years), term: grow(yearly - termPremium, investReturn, years) };
}

// Income to replace, plus loans and goals, minus what's already there. The
// same example as the term insurance guide on the blog.
export const FAMILY = { income: 1200000, loans: 3000000, goals: 2000000, have: 2000000 };
export function coverNeeded(yearsOfIncome) {
  const { income, loans, goals, have } = FAMILY;
  return { need: income * yearsOfIncome + loans + goals - have, tenTimes: income * 10 };
}
