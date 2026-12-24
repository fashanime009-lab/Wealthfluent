import { tippingPoint } from "./tippingPoint.js";

// Lease vs Buy a Car — same logic shape as Rent vs Buy: whichever option
// costs less upfront/monthly, the difference gets invested. Net worth at
// the end = asset value (resale minus loan owed) vs invested portfolio.
export function calculateLeaseVsBuy({
  carPrice,
  downPaymentPct,
  loanRate,
  loanTenureYears,
  monthlyLease,
  dueAtSigning,
  depreciationPct, // annual %
  investReturnPct,
  years,
}) {
  const downPayment = carPrice * (downPaymentPct / 100);
  const loanAmount = carPrice - downPayment;
  const monthlyRate = loanRate / 12 / 100;
  const loanMonths = loanTenureYears * 12;

  const emi =
    monthlyRate === 0
      ? loanAmount / loanMonths
      : (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanMonths)) /
        (Math.pow(1 + monthlyRate, loanMonths) - 1);

  const totalMonths = years * 12;
  const monthlyInvestReturn = investReturnPct / 12 / 100;

  // Both start with the same capital, and whoever pays less invests what
  // they save: upfront, and again every month. Once the loan is paid off
  // that is the buyer, while the lease payments go on.
  let lesseePortfolio = Math.max(0, downPayment - dueAtSigning);
  let buyerPortfolio = Math.max(0, dueAtSigning - downPayment);
  let balance = loanAmount;
  let carValue = carPrice;
  const series = [];

  for (let month = 1; month <= totalMonths; month++) {
    const emiThisMonth = month <= loanMonths ? emi : 0;
    lesseePortfolio = lesseePortfolio * (1 + monthlyInvestReturn) + Math.max(0, emiThisMonth - monthlyLease);
    buyerPortfolio = buyerPortfolio * (1 + monthlyInvestReturn) + Math.max(0, monthlyLease - emiThisMonth);
    balance = month < loanMonths ? balance * (1 + monthlyRate) - emi : 0;
    if (month % 12 === 0) {
      carValue *= 1 - depreciationPct / 100;
      series.push({ year: month / 12, buy: carValue - balance + buyerPortfolio, lease: lesseePortfolio });
    }
  }

  const buyerNetWorth = carValue - balance + buyerPortfolio;
  const lesseeNetWorth = lesseePortfolio;
  const gap = buyerNetWorth - lesseeNetWorth;
  const gapPct = (Math.abs(gap) / Math.max(Math.abs(buyerNetWorth), Math.abs(lesseeNetWorth), 1)) * 100;

  let tone = "caution";
  if (gapPct >= 8) tone = "go";

  return {
    emi,
    downPayment,
    carResaleValue: carValue,
    remainingBalance: balance,
    buyerPortfolio,
    buyerNetWorth,
    lesseeNetWorth,
    gap,
    gapPct,
    winner: gap > 0 ? "buy" : "lease",
    tone,
    series,
  };
}

/** The lease payment, yearly loss in value and loan rate at which the two tie. */
export function leaseVsBuyTippingPoints(inputs) {
  const tie = (key, high) => tippingPoint(calculateLeaseVsBuy, inputs, key, 0, high);
  return {
    monthlyLease: tie("monthlyLease", inputs.carPrice),
    depreciationPct: tie("depreciationPct", 90),
    loanRate: tie("loanRate", 60),
  };
}
