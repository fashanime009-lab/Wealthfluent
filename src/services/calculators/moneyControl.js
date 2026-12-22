import { DEFAULTS } from "../../data/calculatorDefaults.js";

const pick = (block, currency) => block[currency] ?? block.FALLBACK;

// The maths behind the "Get in control" course. Amounts are round figures
// per currency, taken from the calculators' own defaults where one exists.
// The shared fallback pay equals the fallback essentials, which would leave
// nothing to budget, so that one is set here.
export const payFor = (currency) => DEFAULTS.wealthAge.monthlyIncome[currency] ?? 3500;

// 50/30/20, bent the way the lesson teaches: when needs run past 50%, wants
// shrink first and savings stay at 20%.
export function splitPay(currency, needsPct = 60) {
  const pay = payFor(currency);
  const wantsPct = Math.max(0, Math.min(30, 80 - needsPct));
  const savePct = 100 - needsPct - wantsPct;
  return { pay, needsPct, wantsPct, savePct, needs: (pay * needsPct) / 100, wants: (pay * wantsPct) / 100, save: (pay * savePct) / 100 };
}

export function safetyNet(currency, months = 3) {
  const essentials = pick(DEFAULTS.emergencyFund.monthlyExpenses, currency);
  const saving = pick(DEFAULTS.emergencyFund.monthlySaving, currency);
  const target = essentials * months;
  return { pay: payFor(currency), essentials, saving, months, target, monthsToBuild: Math.ceil(target / saving) };
}

const YEARLY_BILL = { INR: 24000, USD: 1200, GBP: 600, EUR: 600, JPY: 60000, AUD: 1200, CAD: 1800, FALLBACK: 1200 };

export function yearlyBill(currency, monthsLeft = 12) {
  const bill = pick(YEARLY_BILL, currency);
  return { bill, monthsLeft, perMonth: bill / monthsLeft };
}

// A earns twice as much but owes more than they own. `owedShare` is how
// much of A's loan is still left, 0 to 100.
export function twoPeople(currency, owedShare = 100) {
  const unit = pick(DEFAULTS.lumpsum.principal, currency);
  const pay = payFor(currency);
  const a = { pay: pay * 2, owns: unit * 10, owes: (unit * 12 * owedShare) / 100 };
  const b = { pay, owns: unit * 6, owes: unit };
  return { a: { ...a, net: a.owns - a.owes }, b: { ...b, net: b.owns - b.owes } };
}
