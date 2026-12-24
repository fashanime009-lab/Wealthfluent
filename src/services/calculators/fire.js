import { sipFutureValue } from "@/utils/projections";

/**
 * The age at which savings first cover 25× that year's spending, or null if
 * they don't within 60 years. Spending rises with inflation; the monthly
 * investment stays the same.
 */
export function fireAgeOf({ currentAge, monthlyExpenses, currentSavings, monthlyInvestment, expectedReturn, inflationRate }) {
  for (let i = 0; i <= 60; i += 1) {
    const wealth = sipFutureValue(monthlyInvestment, i, expectedReturn) + currentSavings * (1 + expectedReturn / 100) ** i;
    const target = monthlyExpenses * (1 + inflationRate / 100) ** i * 12 * 25;
    if (wealth >= target) return currentAge + i;
  }
  return null;
}
