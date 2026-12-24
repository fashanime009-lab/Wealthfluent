import { tippingPoint } from "./tippingPoint.js";

// Debt payoff vs Invest — net worth comparison.
// Both paths deploy the exact same cash every month: minPayment + extra.
// Scenario A sends all of it at the debt until it's gone, then invests the
// whole amount for the rest of the horizon. Scenario B sends only the
// minimum at the debt and invests everything else — including, once its
// debt is finally cleared, the minimum payment that's no longer needed.
// (An earlier version dropped that freed-up minimum in scenario B, so B
// quietly spent less than A each month after payoff and debt-first won
// even when the debt rate was far below the investment return.)
// We compare net worth = investments minus any remaining debt, at the end.
export function calculateDebtVsInvest({
  debtBalance,
  debtRate, // annual %
  minPayment,
  extra,
  investReturnPct, // annual %
  years,
}) {
  const horizonMonths = years * 12;
  const monthlyDebtRate = debtRate / 12 / 100;
  const monthlyInvestReturn = investReturnPct / 12 / 100;
  const monthlyBudget = minPayment + extra;

  // One month of debt service: accrue interest, pay up to `cap`, return the
  // new balance and how much cash actually went to the lender.
  const serviceDebt = (balance, cap) => {
    if (balance <= 0) return { balance: 0, paid: 0, interest: 0 };
    const owed = balance * (1 + monthlyDebtRate);
    const paid = Math.min(cap, owed);
    return { balance: owed - paid, paid, interest: owed - balance };
  };

  // Scenario A: debt-first
  let balanceA = debtBalance;
  let portfolioA = 0;
  let payoffMonth = null;
  let interestA = 0;
  const seriesA = [];
  for (let month = 1; month <= horizonMonths; month++) {
    const step = serviceDebt(balanceA, monthlyBudget);
    balanceA = step.balance;
    interestA += step.interest;
    if (balanceA === 0 && payoffMonth === null) payoffMonth = month;
    portfolioA = portfolioA * (1 + monthlyInvestReturn) + (monthlyBudget - step.paid);
    if (month % 12 === 0) seriesA.push(portfolioA - balanceA);
  }

  // Scenario B: minimum only, invest everything else
  let balanceB = debtBalance;
  let portfolioB = 0;
  let payoffMonthB = null;
  let interestB = 0;
  const seriesB = [];
  for (let month = 1; month <= horizonMonths; month++) {
    const step = serviceDebt(balanceB, minPayment);
    balanceB = step.balance;
    interestB += step.interest;
    if (balanceB === 0 && payoffMonthB === null) payoffMonthB = month;
    portfolioB = portfolioB * (1 + monthlyInvestReturn) + (monthlyBudget - step.paid);
    if (month % 12 === 0) seriesB.push(portfolioB - balanceB);
  }

  const series = seriesA.map((debtFirst, i) => ({
    year: i + 1,
    debtFirst,
    investFirst: seriesB[i],
  }));

  const netWorthA = portfolioA - balanceA;
  const netWorthB = portfolioB - balanceB;
  const gap = netWorthA - netWorthB;
  // Measured against the debt too: net worth passes through zero on the way
  // up, and a small lead next to a near-zero total isn't a clear verdict.
  const gapPct = (Math.abs(gap) / Math.max(Math.abs(netWorthA), Math.abs(netWorthB), debtBalance, 1)) * 100;

  let tone = "caution";
  if (gapPct >= 8) tone = "go";

  return {
    payoffMonth,
    payoffMonthB,
    interestA,
    interestB,
    remainingDebtA: balanceA,
    netWorthA,
    netWorthB,
    portfolioA,
    portfolioB,
    remainingDebtB: balanceB,
    gap,
    gapPct,
    winner: gap > 0 ? "debt" : "invest",
    tone,
    series,
  };
}

/** The debt rate, or investment return, at which the two paths tie. */
export function debtVsInvestTippingPoints(inputs) {
  return {
    debtRate: tippingPoint(calculateDebtVsInvest, inputs, "debtRate", 0, 60),
    investReturnPct: tippingPoint(calculateDebtVsInvest, inputs, "investReturnPct", 0, 60),
  };
}
