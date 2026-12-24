// The numbers each verdict tool opens with, in rupees. The tool pages, the
// Verdict page's examples and its 3D scale all read them from here, so an
// example can never disagree with the tool it links to.
export const VERDICT_DEFAULTS = {
  rentVsBuy: {
    homePrice: 8000000, downPaymentPct: 20, loanRate: 8.5, loanTenureYears: 20, monthlyRent: 25000,
    rentGrowthPct: 5, homeAppreciationPct: 6, investReturnPct: 12, maintenancePct: 1, years: 10,
  },
  debtVsInvest: { debtBalance: 500000, debtRate: 16, minPayment: 15000, extra: 10000, investReturnPct: 12, years: 5 },
  leaseVsBuy: {
    carPrice: 1200000, downPaymentPct: 20, loanRate: 9, loanTenureYears: 5, monthlyLease: 18000,
    dueAtSigning: 100000, depreciationPct: 15, investReturnPct: 10, years: 5,
  },
  insuranceNeed: {
    annualIncome: 1200000, incomeReplacementYears: 15, outstandingLoans: 3000000, futureGoalsCost: 2000000,
    existingSavings: 1000000, existingCover: 1000000,
  },
  termVsEndowment: { annualPremiumBudget: 40000, termPremium: 12000, years: 20, investReturnPct: 12, endowmentReturnPct: 5.5 },
};
