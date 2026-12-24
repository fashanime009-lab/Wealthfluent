export function calculateHomeAffordability({
  propertyPrice,
  downPayment,
  monthlyIncome,
  monthlyExpenses,
  existingEMI,
  loanTenure,
  interestRate,
}) {
  propertyPrice = Number(propertyPrice) || 0;
  downPayment = Number(downPayment) || 0;
  monthlyIncome = Number(monthlyIncome) || 0;
  monthlyExpenses = Number(monthlyExpenses) || 0;
  existingEMI = Number(existingEMI) || 0;
  // `|| default` treats a legitimate 0 as "missing": a 0% rate silently
  // became 8.5%. Only fall back when the value isn't a usable number.
  loanTenure = Number(loanTenure) > 0 ? Number(loanTenure) : 20;
  interestRate = Number.isFinite(Number(interestRate)) && Number(interestRate) >= 0 ? Number(interestRate) : 8.5;

  const loanAmount = Math.max(
    propertyPrice - downPayment,
    0
  );

  const availableCashFlow =
    monthlyIncome -
    monthlyExpenses -
    existingEMI;

  const monthlyInterest =
    interestRate / 12 / 100;

  const totalMonths =
    loanTenure * 12;

  let estimatedEMI = 0;

  if (loanAmount > 0 && monthlyInterest === 0) {
    estimatedEMI = loanAmount / totalMonths;
  } else if (loanAmount > 0) {
    estimatedEMI =
      (
        loanAmount *
        monthlyInterest *
        Math.pow(
          1 + monthlyInterest,
          totalMonths
        )
      ) /
      (
        Math.pow(
          1 + monthlyInterest,
          totalMonths
        ) - 1
      );
  }

  const monthlyCashAfterEMI =
    availableCashFlow -
    estimatedEMI;

  const emiRatio =
    monthlyIncome > 0
      ? (estimatedEMI / monthlyIncome) * 100
      : 0;

  const debtToIncomeRatio =
    monthlyIncome > 0
      ? (
          (existingEMI + estimatedEMI) /
          monthlyIncome
        ) * 100
      : 0;

  let affordabilityScore;
  let recommendation;

  // Rated on ALL EMIs (the new one plus existing loans), not the new EMI
  // alone: a new EMI at 30% of income on top of existing EMIs at 30% used
  // to rate "Excellent" with 60% of income already going to loans. And a
  // home that leaves less than nothing each month is High Risk whatever
  // the ratio says.
  if (monthlyCashAfterEMI < 0) {
    affordabilityScore = 30;
    recommendation = "High Risk";
  } else if (debtToIncomeRatio <= 30) {
    affordabilityScore = 90;
    recommendation = "Excellent";
  } else if (debtToIncomeRatio <= 40) {
    affordabilityScore = 75;
    recommendation = "Good";
  } else if (debtToIncomeRatio <= 50) {
    affordabilityScore = 55;
    recommendation = "Caution";
  } else {
    affordabilityScore = 30;
    recommendation = "High Risk";
  }

  return {
    loanAmount,
    availableCashFlow,
    estimatedEMI,
    monthlyCashAfterEMI,
    emiRatio,
    debtToIncomeRatio,
    affordabilityScore,
    recommendation,
  };
}

// Highest loan an EMI can support at a given rate and tenure.
export function loanForEmi(emi, annualRate, years) {
  const r = annualRate / 12 / 100;
  const n = years * 12;
  if (emi <= 0 || n <= 0) return 0;
  return r === 0 ? emi * n : (emi * (Math.pow(1 + r, n) - 1)) / (r * Math.pow(1 + r, n));
}

// The dearest home that keeps all EMIs within `share` percent of income and
// still leaves the month's expenses covered. Matches the rating above: a
// price up to homeLimit(inputs, 40) is rated Good or better.
export function homeLimit(inputs, share) {
  const { monthlyIncome, monthlyExpenses, existingEMI, downPayment, interestRate, loanTenure } = inputs;
  const byShare = (monthlyIncome * share) / 100 - existingEMI;
  const byCash = monthlyIncome - monthlyExpenses - existingEMI;
  const emi = Math.max(0, Math.min(byShare, byCash));
  const loan = loanForEmi(emi, interestRate, loanTenure);
  return { emi, loan, price: loan + downPayment, cashDecides: byCash < byShare };
}

// The least a buyer in India must put in: RBI caps a home loan at 90% of the
// value up to ₹30 lakh, 80% up to ₹75 lakh and 75% above that.
export function minDownIndia(price) {
  const most = Math.max(Math.min(price * 0.9, 3000000), Math.min(price * 0.8, 7500000), price * 0.75);
  return price - most;
}

// What has to be in the bank on the day: the down payment, taxes and fees at
// `costs` percent of the price, and six months of bills with the new EMI.
export function dayOne(inputs, costs) {
  const { estimatedEMI } = calculateHomeAffordability(inputs);
  const down = Math.min(inputs.downPayment, inputs.propertyPrice);
  const fees = (inputs.propertyPrice * costs) / 100;
  const cushion = 6 * (inputs.monthlyExpenses + inputs.existingEMI + estimatedEMI);
  return { down, fees, cushion, total: down + fees + cushion };
}
