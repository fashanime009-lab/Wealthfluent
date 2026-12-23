import { DEFAULTS } from "../../data/calculatorDefaults.js";
import { emiBreakdown } from "../../utils/projections.js";
import { compareDebtStrategies } from "../tools/debtPayoffStrategy.js";

const pick = (block, currency) => block[currency] ?? block.FALLBACK;

// The maths behind the "Debt and home" course. Amounts are round figures per
// currency, from the calculators' own defaults where one exists. The rates
// below are examples at a typical level for each currency, not quotes.
const CARD_RATE = { INR: 36, USD: 22, GBP: 24, EUR: 18, JPY: 15, AUD: 20, CAD: 20, FALLBACK: 20 };
const LOAN_RATE = { INR: 14, USD: 12, GBP: 9, EUR: 8, JPY: 6, AUD: 11, CAD: 10, FALLBACK: 10 };

// A bigger card balance at a high rate next to a smaller loan at a low one,
// so "highest rate first" and "smallest first" pick different debts.
// `extraPct` is the extra paid each month, as a % of the loan.
export function twoDebts(currency, extraPct = 10) {
  const loan = pick(DEFAULTS.lumpsum.principal, currency);
  const card = loan * 1.5;
  const extra = (loan * extraPct) / 100;
  const cardRate = pick(CARD_RATE, currency);
  const loanRate = pick(LOAN_RATE, currency);
  const result = compareDebtStrategies({
    debts: [
      { id: "card", balance: card, rate: cardRate, minPayment: card * 0.05 },
      { id: "loan", balance: loan, rate: loanRate, minPayment: loan * 0.03 },
    ],
    extraMonthly: extra,
  });
  return {
    card, loan, cardRate, loanRate, extra,
    rateFirst: result.avalanche.totalInterest,
    smallFirst: result.snowball.totalInterest,
    saved: result.interestSaved,
  };
}

const CARD_LIMIT = { INR: 100000, USD: 10000, GBP: 5000, EUR: 5000, JPY: 500000, AUD: 10000, CAD: 10000, FALLBACK: 5000 };

// How much of a card's limit is in use, against the "under 30%" guide.
export function cardUse(currency, usedPct = 25) {
  const limit = pick(CARD_LIMIT, currency);
  const used = (limit * usedPct) / 100;
  const line = limit * 0.3;
  return { limit, used, usedPct, line, over: Math.max(0, used - line) };
}

export function homeLoan(currency, years = 15) {
  const loan = pick(DEFAULTS.emi.loan, currency);
  const rate = pick(DEFAULTS.emi.rate, currency);
  const { emi, totalInterest } = emiBreakdown(loan, rate, years);
  return { loan, rate, years, monthly: emi, interest: totalInterest };
}

// What the same loan costs each month at a rate one point higher.
export function onePointMore(currency) {
  const { loan, rate } = homeLoan(currency);
  const years = pick(DEFAULTS.emi.years, currency);
  return { loan, rate, years, extra: emiBreakdown(loan, rate + 1, years).emi - emiBreakdown(loan, rate, years).emi };
}

const RENT = { INR: 18000, USD: 2200, GBP: 1400, EUR: 1100, JPY: 130000, AUD: 2600, CAD: 2400, FALLBACK: 1400 };
export const BUYING_COST_PCT = 6;
export const UPKEEP_PCT = 1;

// Money that never comes back, averaged per month over a stay of `years`:
// rent for a renter; loan interest, upkeep and one-off buying costs for an
// owner. Loan repayments are left out because they buy the home. Price
// changes, rent rises and what the deposit could earn are left out too.
export function rentOrBuy(currency, years = 3) {
  const d = DEFAULTS.homeAffordability;
  const price = pick(d.propertyPrice, currency);
  const loan = price - pick(d.downPayment, currency);
  const { emi } = emiBreakdown(loan, pick(d.interestRate, currency), pick(d.loanTenure, currency));
  const r = pick(d.interestRate, currency) / 1200;
  const months = years * 12;
  let balance = loan;
  let interest = 0;
  for (let m = 0; m < months; m++) {
    const due = balance * r;
    interest += due;
    balance -= emi - due;
  }
  const fees = (price * BUYING_COST_PCT) / 100;
  const upkeep = ((price * UPKEEP_PCT) / 100) * years;
  return { price, rent: pick(RENT, currency), fees, years, buying: (interest + upkeep + fees) / months, feesPerMonth: fees / months };
}
