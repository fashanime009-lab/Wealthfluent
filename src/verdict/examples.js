import { calculateRentVsBuy } from "./logic/rentVsBuy.js";
import { calculateDebtVsInvest } from "./logic/debtVsInvest.js";
import { calculateLeaseVsBuy } from "./logic/leaseVsBuy.js";
import { calculateInsuranceNeed } from "./logic/insuranceNeed.js";
import { calculateTermVsEndowment } from "./logic/termVsEndowment.js";
import { VERDICT_DEFAULTS as D } from "./defaults.js";

// Each verdict tool's own result at the numbers it opens with, for the
// Verdict page and the home page. Worked out here rather than typed in, so
// the example always matches what the visitor sees on opening the tool.
// Amounts are in rupees; show them through exampleAmount(). `setup` and
// `headline` get a formatter for one rupee amount.
const rent = calculateRentVsBuy(D.rentVsBuy);
const debt = calculateDebtVsInvest(D.debtVsInvest);
const lease = calculateLeaseVsBuy(D.leaseVsBuy);
const cover = calculateInsuranceNeed(D.insuranceNeed);
const term = calculateTermVsEndowment(D.termVsEndowment);

export const VERDICT_EXAMPLES = [
  {
    slug: "rent-vs-buy",
    category: "Housing",
    tone: rent.tone,
    a: { label: "Buying", value: rent.buyerNetWorth },
    b: { label: "Renting & investing", value: rent.renterNetWorth },
    setup: (fmt) => `${fmt(D.rentVsBuy.homePrice)} home or ${fmt(D.rentVsBuy.monthlyRent)} rent, over ${D.rentVsBuy.years} years`,
    headline: (fmt) => `${rent.winner === "buy" ? "Buying" : "Renting"} wins by ${fmt(Math.abs(rent.gap))}`,
  },
  {
    slug: "debt-vs-invest",
    category: "Debt",
    tone: debt.tone,
    a: { label: "Debt-first", value: debt.netWorthA },
    b: { label: "Invest-first", value: debt.netWorthB },
    setup: (fmt) => `${fmt(D.debtVsInvest.debtBalance)} debt at ${D.debtVsInvest.debtRate}%, ${fmt(D.debtVsInvest.extra)} spare a month`,
    headline: (fmt) => `${debt.winner === "debt" ? "Debt-first" : "Invest-first"} is ahead by ${fmt(Math.abs(debt.gap))}`,
  },
  {
    slug: "lease-vs-buy-car",
    category: "Vehicles",
    tone: lease.tone,
    a: { label: "Buying", value: lease.buyerNetWorth },
    b: { label: "Leasing & investing", value: lease.lesseeNetWorth },
    setup: (fmt) => `${fmt(D.leaseVsBuy.carPrice)} car or ${fmt(D.leaseVsBuy.monthlyLease)} lease, over ${D.leaseVsBuy.years} years`,
    headline: (fmt) => `${lease.winner === "buy" ? "Buying" : "Leasing"} wins by ${fmt(Math.abs(lease.gap))}`,
  },
  {
    slug: "insurance-need",
    category: "Insurance",
    tone: cover.tone,
    a: { label: "What you'd need", value: cover.totalNeed },
    b: { label: "What you have", value: cover.totalHave },
    setup: (fmt) => `${fmt(D.insuranceNeed.annualIncome)} income, ${fmt(D.insuranceNeed.outstandingLoans)} in loans`,
    headline: (fmt) => `${fmt(cover.additionalCoverNeeded)} more cover needed`,
  },
  {
    slug: "term-vs-endowment",
    category: "Insurance",
    tone: term.tone,
    a: { label: "Term + invest", value: term.maturityTermInvest },
    b: { label: "Endowment / ULIP", value: term.maturityEndowment },
    setup: (fmt) => `${fmt(D.termVsEndowment.annualPremiumBudget)} a year for ${D.termVsEndowment.years} years`,
    headline: (fmt) => `${term.winner === "termInvest" ? "Term + invest" : "Endowment"} wins by ${fmt(Math.abs(term.gap))}`,
  },
];
