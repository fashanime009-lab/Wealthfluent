import { tippingPoint } from "./tippingPoint.js";

// Term Insurance + Invest vs Endowment/ULIP — maturity value comparison.
// Both paths spend the exact same total premium budget each year. Term +
// Invest pays a cheap term premium for real cover and invests everything
// left over in the market. Endowment/ULIP puts the whole budget into the
// policy, which bundles a much smaller amount of cover with an investment
// return that's historically far lower than the market, after charges.
// Premiums are due in advance, so each year's money goes in at the start of
// the year and has grown for that year by the end of it.
export function calculateTermVsEndowment({
  annualPremiumBudget,
  termPremium,
  years,
  investReturnPct, // annual %
  endowmentReturnPct, // annual %, net of charges
}) {
  const investable = Math.max(0, annualPremiumBudget - termPremium);

  let portfolioA = 0; // Term + Invest
  let portfolioB = 0; // Endowment / ULIP
  const series = [];

  for (let year = 1; year <= years; year++) {
    portfolioA = (portfolioA + investable) * (1 + investReturnPct / 100);
    portfolioB = (portfolioB + annualPremiumBudget) * (1 + endowmentReturnPct / 100);
    series.push({ year, termInvest: portfolioA, endowment: portfolioB });
  }

  const gap = portfolioA - portfolioB;
  const gapPct = (Math.abs(gap) / Math.max(portfolioA, portfolioB, 1)) * 100;

  let tone = "caution";
  if (gapPct >= 8) tone = "go";

  return {
    maturityTermInvest: portfolioA,
    maturityEndowment: portfolioB,
    totalPremiumsPaid: annualPremiumBudget * years,
    gap,
    gapPct,
    winner: gap > 0 ? "termInvest" : "endowment",
    tone,
    series,
  };
}

/** The market return, policy return and term premium at which the two tie. */
export function termVsEndowmentTippingPoints(inputs) {
  const tie = (key, high) => tippingPoint(calculateTermVsEndowment, inputs, key, 0, high);
  return {
    investReturnPct: tie("investReturnPct", 60),
    endowmentReturnPct: tie("endowmentReturnPct", 60),
    termPremium: tie("termPremium", inputs.annualPremiumBudget),
  };
}
