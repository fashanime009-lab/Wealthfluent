import { assumptionsFor, defaultFor } from "@/data/calculatorDefaults";
import { boundsFor } from "@/data/calculatorFieldBounds";
import { fireAgeOf } from "./fire";
import { homeLimit } from "./homeAffordability";
import { growSip, sipInHistory } from "./sip";

const GROW_TO_AGE = 60;
const HOME_SHARE = 30; // percent of income: the "comfortable" line on the home page
const DOWN_SHARE = 0.2;

/**
 * What the home page's four numbers already say, worked out by the same
 * engines as the calculators. Each answer carries `prefill`, the values its
 * calculator opens with, so the two show the same figure.
 */
export function myAnswers({ age, income, saving, netWorth, currency }) {
  const { equityReturn, inflation } = assumptionsFor(currency);
  const spending = Math.max(0, income - saving);

  const years = age <= GROW_TO_AGE - 10 ? GROW_TO_AGE - age : 10;
  const sip = { monthly: saving, years };
  const plan = growSip({ ...sip, rate: equityReturn });
  const real = sipInHistory(sip);

  const rate = defaultFor("homeAffordability", "interestRate", currency);
  const term = defaultFor("homeAffordability", "loanTenure", currency);
  const limit = homeLimit(
    { monthlyIncome: income, monthlyExpenses: spending, existingEMI: 0, downPayment: 0, interestRate: rate, loanTenure: term },
    HOME_SHARE,
  );
  // Rounded down to the slider's steps, so the home still fits when opened.
  const { step } = boundsFor("homeAffordability", "downPayment", currency, { propertyPrice: Infinity });
  const loan = Math.floor(limit.loan / step) * step;
  const down = Math.ceil((loan * DOWN_SHARE) / (1 - DOWN_SHARE) / step) * step;

  const fire = { currentAge: age, monthlyExpenses: spending, currentSavings: netWorth, monthlyInvestment: saving };
  const freeAt = fireAgeOf({ ...fire, expectedReturn: equityReturn, inflationRate: inflation });

  return {
    grow: { years, untilAge: age + years, rate: equityReturn, plan, inflation, today: plan.value / (1 + inflation / 100) ** years, worst: real.worst, best: real.best, prefill: { sip } },
    home: {
      emi: limit.emi,
      loan: limit.loan,
      rate,
      years: term,
      cashDecides: limit.cashDecides,
      prefill: {
        homeAffordability: { monthlyIncome: income, monthlyExpenses: spending, existingEMI: 0, propertyPrice: loan + down, downPayment: down },
      },
    },
    free: {
      number: spending * 12 * 25,
      have: netWorth,
      age: freeAt,
      // The FIRE page's target age has to be after today's.
      prefill: { fire: { ...fire, retirementAge: Math.min(80, Math.max(age + 1, freeAt ?? 60)) } },
    },
    // No answer of its own: these open the Retirement Calculator.
    retire: { prefill: { retirement: { age, retireAge: Math.max(GROW_TO_AGE, age + 1), saved: Math.max(0, netWorth), monthly: saving, spending } } },
    cushion: {
      months: spending > 0 ? netWorth / spending : null,
      prefill: { emergencyFund: { monthlyExpenses: spending, currentSavings: netWorth, monthlySaving: saving } },
    },
  };
}
