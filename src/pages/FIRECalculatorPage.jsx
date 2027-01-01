import { useSettings } from "../context/SettingsContext";
import { formatCurrency } from "../utils/currency";
import { useState } from "react";
import { Link } from "react-router-dom";
import { coast, fireAgeOf, firePath, freedomScore, freedomSteps, monthlyForFire } from "@/services/calculators/fire";
import { retireInHistory } from "@/services/calculators/retire";
import usePrefill from "@/hooks/usePrefill";
import { useDefaultableObjectCustom, useFieldBounds } from "@/hooks/useDefaultableField";
import { defaultFor, assumptionsFor } from "@/data/calculatorDefaults";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import SliderField from "@/components/calculators/SliderField";
import FireStage from "@/components/fire/FireStage";
import FireTable from "@/components/fire/FireTable";
import FreedomSteps from "@/components/fire/FreedomSteps";
import BridgeScene from "@/components/fire/BridgeScene";
import HowCareful from "@/components/fire/HowCareful";
import BudgetOffer from "@/components/plan/BudgetOffer";
import { firePatch } from "@/services/tools/budgetLink";
import PlanLevers from "@/components/plan/PlanLevers";
import { card, green, ink, muted } from "@/components/plan/styles";
import MoreInputs from "@/components/verdict/MoreInputs";
import CalcSection from "@/components/calculators/CalcSection";
import CalcTable from "@/components/calculators/CalcTable";
import { calcLinkClass, calcStrongClass } from "@/components/calculators/calcStyles";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";

const FAQ_ITEMS = [
  { q: "Is the 4% rule still valid today?", a: "It remains a widely used starting point, though some planners now suggest a more conservative 3.25-3.5% for very long retirements (40+ years) given today's valuations and lower expected bond returns compared to when the original research was done." },
  { q: "Does this account for taxes on withdrawals?", a: "No — this is a pre-tax projection. Depending on which account types your investments sit in, actual withdrawals may be taxed, meaning your real-world FIRE number could need to be somewhat higher than shown here." },
  { q: "What if my freedom score is below 100%?", a: "You have three levers: increase your monthly investment, push back your target retirement age, or reduce your target annual expenses (which also lowers your FIRE number, since it's 25× annual expenses)." },
  { q: "Is 25 times expenses enough in India?", a: "It's a common starting point, but many Indian planners use 30 to 35 times, because inflation has been higher than in the US where the 4% rule was studied, retirements that start early last longer, and healthcare costs rise quickly. Running the numbers at 30× gives you a margin of safety." },
  { q: "What is Coast FIRE?", a: "Coast FIRE means you've already saved enough that, left invested, it will grow to your FIRE number by your target retirement age without any further contributions. After that point you only need to earn enough to cover your living costs, which lets you work less or take a lower-paid job you prefer." },
  { q: "How does my savings rate affect when I can retire?", a: "Much more than your income does. Saving more both grows your investments faster and shows you can live on less, which lowers the FIRE number you need. The savings-rate table on this page shows how the years to financial independence fall as the rate rises." },
];

// Years until savings at rate `s` (as a share of income), invested at a
// real return `rr`, reach 25× the yearly spending they leave behind.
// Works in today's money, so income growth and inflation cancel out.
function yearsToFire(s, rr) {
  if (s >= 1) return 0;
  const target = 25 * (1 - s);
  let wealth = 0;
  for (let year = 1; year <= 80; year++) {
    wealth = wealth * (1 + rr) + s;
    if (wealth >= target) return year;
  }
  return null;
}

const MULTIPLES = [25, 30, 35];
const PLAN_TO = 90;

// Changes that would make work optional sooner, each worked out in full.
function findLevers({ inputs, freeAt, target, fmt, bounds, set, setStep }) {
  const levers = [];
  const add = (label, change, note, apply) => {
    const age = fireAgeOf({ ...inputs, ...change });
    if (age === null || (freeAt !== null && age >= freeAt)) return;
    const sooner = freeAt === null ? "" : `, ${freeAt - age} ${freeAt - age === 1 ? "year" : "years"} sooner`;
    levers.push({ label, result: `Free at ${age}${sooner}`, note, apply });
  };
  const { monthlyInvestment: monthly, monthlyExpenses: spend } = inputs;
  const nice = (v) => Math.ceil(v / bounds.monthlyInvestment.step - 1e-9) * bounds.monthlyInvestment.step;
  const needed = monthlyForFire(inputs, target.year);
  if (needed !== null && nice(needed) > monthly && nice(needed) <= bounds.monthlyInvestment.max) {
    add(`Invest ${fmt(nice(needed))} a month`, { monthlyInvestment: nice(needed) }, `${fmt(nice(needed) - monthly)} more than now. That's what your target age takes.`, () => set({ monthlyInvestment: nice(needed) }));
  }
  if (inputs.step < 10 && monthly > 0) add("Invest 10% more every year", { step: 10 }, `Start with ${fmt(monthly)} and raise it as your pay goes up.`, () => setStep(10));
  const cut = Math.round((spend * 0.1) / (bounds.monthlyInvestment.step / 5)) * (bounds.monthlyInvestment.step / 5);
  if (cut > 0 && cut < spend) {
    const change = { monthlyExpenses: spend - cut, monthlyInvestment: monthly + cut };
    add(`Spend ${fmt(cut)} a month less, and invest it`, change, "It counts twice: more goes in, and you need a smaller number.", () => set(change));
  }
  return levers;
}

const fromBudget = (fmt) => (budget) => ({
  title: `Your budget spends ${fmt(budget.spending)} a month and ${budget.longTerm > 0 ? `invests ${fmt(budget.longTerm)} for the long term` : "has nothing invested for the long term yet"}.`,
  note: [
    budget.loans > 0 && `The spending includes ${fmt(budget.loans)} of loan payments. Take them off if they'll be over before you stop work.`,
    budget.unclear && `It also includes "${budget.unclear}".`,
  ]
    .filter(Boolean)
    .join(" "),
});

export default function FIRECalculatorPage() {
  const { settings } = useSettings();
  const prefill = usePrefill("fire");
  const [formData, setFormData] = useDefaultableObjectCustom((currency) => ({
    currentAge: defaultFor("fire", "currentAge", currency),
    retirementAge: defaultFor("fire", "retirementAge", currency),
    monthlyExpenses: defaultFor("fire", "monthlyExpenses", currency),
    currentSavings: defaultFor("fire", "currentSavings", currency),
    monthlyInvestment: defaultFor("fire", "monthlyInvestment", currency),
    expectedReturn: assumptionsFor(currency).equityReturn,
    inflationRate: assumptionsFor(currency).inflation,
    ...prefill(currency),
  }));

  const [step, setStep] = useState(0);
  const [multiple, setMultiple] = useState(25);
  const set = (change) => setFormData({ ...formData, ...change });

  const inputs = { ...formData, step, multiple };
  const path = firePath(inputs);
  // A target age at or below today's means stopping now.
  const target = path[Math.min(path.length - 1, Math.max(0, formData.retirementAge - formData.currentAge))];
  const freeAt = fireAgeOf(inputs);
  const coasting = coast(inputs, target.year);
  const results = {
    futureExpenses: target.target / 12 / multiple,
    freedomScore: freedomScore(target.share),
    fireAge: freeAt,
    coastNumber: coasting.today,
  };

  // Shared, currency-aware formatting (lakh/crore for INR) instead of the
  // hardcoded en-US grouping this page used to apply after a bare symbol.
  const fmt = (v) => formatCurrency(v, settings.currency);

  const currentAgeBounds = useFieldBounds("fire", "currentAge");
  const retirementAgeBounds = useFieldBounds("fire", "retirementAge");
  const monthlyExpensesBounds = useFieldBounds("fire", "monthlyExpenses");
  const currentSavingsBounds = useFieldBounds("fire", "currentSavings");
  const monthlyInvestmentBounds = useFieldBounds("fire", "monthlyInvestment");
  const expectedReturnBounds = useFieldBounds("fire", "expectedReturn");
  const inflationRateBounds = useFieldBounds("fire", "inflationRate");

  const levers = findLevers({ inputs, freeAt, target, fmt, bounds: { monthlyInvestment: monthlyInvestmentBounds }, set, setStep });
  // Each number, tested from the age it's reached.
  const careful = MULTIPLES.map((m) => {
    const age = fireAgeOf({ ...inputs, multiple: m });
    const years = PLAN_TO - (age ?? PLAN_TO);
    const tested = years > 0 && formData.monthlyExpenses > 0 ? retireInHistory({ pot: m * 12, gap: 1, years, shares: 75 }) : null;
    return { multiple: m, number: formData.monthlyExpenses * 12 * m, age, lasted: tested?.lasted, of: tested?.runs.length };
  });
  // The table runs a little past the finish, or to the target if that's later.
  const tableTo = Math.min(path.length - 1, Math.max(target.year, freeAt === null ? 40 : freeAt - formData.currentAge) + 1);

  const realReturn = (1 + formData.expectedReturn / 100) / (1 + formData.inflationRate / 100) - 1;
  const savingsRows = [10, 20, 30, 40, 50, 60].map((pct) => {
    const n = yearsToFire(pct / 100, realReturn);
    return [`${pct}% of income`, n === null ? "80+ years" : `About ${n} years`];
  });
  const expenseRows = [0.5, 1, 1.5, 2].map((k) => {
    const monthly = Math.round(formData.monthlyExpenses * k);
    return [`${fmt(monthly)} a month`, fmt(monthly * 12 * 25), fmt(monthly * 12 * 30)];
  });

  const slider = (label, name, bounds, more) => (
    <SliderField label={label} value={formData[name]} onChange={(v) => set({ [name]: v })} {...bounds} {...more} />
  );

  return (
    <>
      <Seo
        title="FIRE Calculator: Your Financial Independence Number"
        description="Plan your financial independence with our FIRE Calculator. Estimate wealth, FIRE number, and retirement timeline with inflation-adjusted projections."
        path="/fire-calculator"
        keywords="FIRE calculator, financial independence, retire early, wealth planning, retirement calculator"
        jsonLd={[
        calculatorSchema({
          name: "FIRE Calculator",
          description: "Plan your financial independence with our FIRE Calculator. Estimate wealth, FIRE number, and retirement timeline with inflation-adjusted projections.",
          path: "/fire-calculator",
        }),
        faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        howToSchema({
          name: "How to Use the FIRE Calculator",
          description: "Plan your Financial Independence, Retire Early journey by estimating your wealth, FIRE number, and freedom score.",
          steps: [
            { name: "Enter your current age", text: "Enter your current age in the Current age field." },
            { name: "Enter your target retirement age", text: "Enter the age you'd like to retire by in the Retirement age field." },
            { name: "Enter your monthly expenses", text: "Enter your current monthly expenses in the Monthly expenses field." },
            { name: "Enter your current savings", text: "Enter how much you've already saved in the Current savings field." },
            { name: "Enter your monthly investment", text: "Enter how much you invest every month in the Monthly investment field." },
            { name: "Enter the expected return", text: "Enter your expected annual rate of return as a percentage in the Expected return field." },
            { name: "Enter the inflation rate", text: "Enter your assumed annual inflation rate as a percentage in the Inflation rate field." },
            { name: "View your result instantly", text: "The calculator instantly shows the age work becomes optional, your freedom score, estimated wealth and FIRE number." },
          ],
        }),
      ]}
      />

      <div className="relative overflow-x-clip bg-[#eef1ec] dark:bg-[#0b1210]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
        />
        <div className="relative mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-12 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.05fr]">
            <div>
              <span className={`inline-flex rounded-full bg-[#047857]/10 px-3.5 py-1.5 text-[13px] font-semibold dark:bg-[#34d399]/12 ${green}`}>Retirement planning · works worldwide</span>
              <h1 className={`font-display mt-4 text-[clamp(38px,5.4vw,60px)] font-extrabold leading-[1.02] tracking-[-0.035em] ${ink}`}>
                FIRE <span className={green}>Calculator</span>
              </h1>
              <p className="mt-4 max-w-[60ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                Financial independence isn&apos;t one far-off day. See how much of every month your money already pays for, and when it pays for all of it.
              </p>
            </div>
            <BridgeScene monthlyExpenses={defaultFor("fire", "monthlyExpenses", settings.currency)} fmt={fmt} />
          </div>

          <BudgetOffer read={firePatch} values={formData} describe={fromBudget(fmt)} onUse={set} hint="Not sure what you spend or can invest?" />

          <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
            <div className={`p-6 sm:p-7 ${card}`}>
              <div className="space-y-7">
                {slider("Current age", "currentAge", currentAgeBounds)}
                {slider("Retirement age", "retirementAge", retirementAgeBounds, {
                  hint: formData.retirementAge <= formData.currentAge ? "At or below your current age, so the figures assume you stop work now." : "When you'd like work to be optional.",
                })}
                {slider("Monthly expenses", "monthlyExpenses", monthlyExpensesBounds, { format: fmt })}
                {slider("Current savings", "currentSavings", currentSavingsBounds, { format: fmt })}
                {slider("Monthly investment", "monthlyInvestment", monthlyInvestmentBounds, { format: fmt })}
              </div>
              <div className="mt-7">
                <MoreInputs title="Returns, inflation and raises" summary={`${formData.expectedReturn}% return, prices up ${formData.inflationRate}% a year, investing ${step > 0 ? `${step}% more each year` : "the same each year"}`}>
                  {slider("Expected return (p.a.)", "expectedReturn", expectedReturnBounds, { suffix: "%", hint: "Sample value. Enter your own." })}
                  {slider("Inflation rate (p.a.)", "inflationRate", inflationRateBounds, { suffix: "%", hint: "Sample value. Enter your own." })}
                  <SliderField label="Raise the investment every year by" value={step} onChange={setStep} min={0} max={25} step={1} suffix="%" />
                </MoreInputs>
              </div>
            </div>
            <div className="lg:sticky lg:top-24">
              <FireStage inputs={inputs} path={path} freeAt={freeAt} target={target} fmt={fmt} />
              {formData.monthlyExpenses > 0 && (
                <div className="mt-4">
                  <PostResultPrompt label={`FIRE number (${multiple}×)`} value={`${fmt(path[0].target)}, ${freeAt === null ? "not within 60 years" : `free at ${freeAt}`}`} route="/fire-calculator" />
                </div>
              )}
            </div>
          </div>

          {formData.monthlyExpenses > 0 && (
            <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
              <PlanLevers title="What would get you there sooner" intro="One change at a time, worked out on your plan." levers={levers} />
              <FreedomSteps steps={freedomSteps(path)} age={formData.currentAge} coastAge={coasting.age} target={target.age} />
              <div className="lg:col-span-2">
                <HowCareful options={careful} value={multiple} onChange={setMultiple} until={PLAN_TO} fmt={fmt} />
              </div>
              <div className="lg:col-span-2">
                <FireTable rows={path.slice(0, tableTo + 1)} freeAt={freeAt} fmt={fmt} />
              </div>
            </div>
          )}
          <p className={`mt-6 max-w-[80ch] text-[12.5px] leading-5 ${muted}`}>
            These projections are for illustrative purposes only and do not guarantee actual returns. Market
            returns are subject to volatility and past performance does not indicate future results. Please
            consult a certified financial advisor for personalised advice. The FIRE number is {multiple} times a
            year&apos;s spending{multiple === 25 ? ", the 4% withdrawal rule," : ""} and rises with inflation. Actual retirement needs may vary.
          </p>

          <div className="mt-16">

            <CalcSection title="Financial insights">
              <CalcBenefitGrid
                items={[
                  {
                    title: "Retirement timeline",
                    text:
                      results.fireAge === null
                        ? "At your current investment and spending, your projected wealth doesn't reach your FIRE number within 60 years. Investing more or spending less are the two levers."
                        : `At your current pace, your projected wealth first covers ${multiple}× your expenses at age ${results.fireAge}${results.fireAge <= formData.retirementAge ? `, on or before your target of ${formData.retirementAge}` : `, ${results.fireAge - formData.retirementAge} years after your target of ${formData.retirementAge}`}.`,
                  },
                  { title: "Inflation impact", text: `Future monthly expenses after inflation may be approximately ${fmt(results.futureExpenses)}.` },
                  { title: "Wealth optimization", text: "Increasing your monthly investments by even 10–15% can significantly accelerate your path to independence." },
                  { title: "FIRE readiness", text: `Your current trajectory gives a ${results.freedomScore}% freedom score, indicating the progress toward your FIRE goal.` },
                ]}
              />
            </CalcSection>

            <CalcSection title="What is a FIRE calculator?">
              <p>
                FIRE stands for Financial Independence, Retire Early — a movement centered on saving and investing
                aggressively enough to cover your living expenses from investment returns alone, independent of a
                traditional retirement age. This calculator projects your investment growth against your target
                "FIRE number" and shows a freedom score: how close your current savings trajectory gets you to that
                number by your chosen age.
              </p>
              <p>
                FIRE isn't only about retiring at 35 — for most people it's really about optionality: reaching a
                savings rate and net worth where working becomes a choice rather than a necessity, whether or not
                you actually stop working at that point.
              </p>
            </CalcSection>

            <CalcSection title="How is your FIRE number calculated?">
              <p>
                Your FIRE number is based on the widely-used 4% rule — the idea that withdrawing 4% of a
                well-diversified portfolio annually has historically had a high probability of lasting 30+ years:
              </p>
              <p className="font-mono-tech border border-[#111814]/12 px-4 py-3 text-[13px] tabular-nums text-[#111814] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]">
                FIRE Number = Annual Expenses × 25
              </p>
              <p>
                Multiplying by 25 is mathematically the same as dividing by 4% — it's the portfolio size at which a
                4% withdrawal covers a full year of expenses. This calculator first inflates your current monthly
                expenses forward to your target retirement age, then multiplies the annualized result by {multiple} to get
                your FIRE number, and separately projects your actual investment growth (current savings plus
                ongoing monthly investments, compounded at your expected return) to calculate your freedom score —
                what percentage of that FIRE number your current plan reaches.
              </p>
            </CalcSection>

            <CalcSection title="Your savings rate decides when">
              <p>
                The single biggest driver of when you reach financial independence is the share of your income you
                save. Here's roughly how long it takes, starting from nothing, at a real return of{" "}
                {(realReturn * 100).toFixed(1)}% a year ({formData.expectedReturn}% return minus {formData.inflationRate}% inflation):
              </p>
              <CalcTable caption="Years to save 25× your yearly spending, from zero" columns={["You save", "Time to FIRE"]} rows={savingsRows} />
              <p>
                Saving more works twice: your investments grow faster, and you prove you can live on less, which
                shrinks the number you need. Existing savings shorten every row.
              </p>
            </CalcSection>

            <CalcSection title="FIRE number by monthly spending">
              <CalcTable
                caption="In today's money, before inflation"
                columns={["Monthly spending", "FIRE number (25×)", "Cautious (30×)"]}
                rows={expenseRows}
              />
              <p>
                In India, where inflation has run higher than in the US and an early retirement can last 40 years
                or more, many planners use 30× or more. Your FIRE number in the results above is higher than this
                table because it inflates your expenses to your target age first.
              </p>
            </CalcSection>

            <CalcSection title="Coast FIRE: the halfway milestone">
              <p>
                Coast FIRE is the point where you've saved enough that, left alone, it will grow to your FIRE number
                by your target age. With your inputs, that's about{" "}
                <strong className={calcStrongClass}>{fmt(Math.round(results.coastNumber))}</strong> invested today. Once
                you're there, you only need to earn enough to cover your living costs, which lets you work less or
                choose a job for reasons other than pay.
              </p>
              <p>
                Once you reach FIRE, the{" "}
                <Link to="/swp-calculator" className={calcLinkClass}>
                  SWP Calculator
                </Link>{" "}
                and the{" "}
                <Link to="/annual-retirement-income" className={calcLinkClass}>
                  Annual Retirement Income Calculator
                </Link>{" "}
                show how long withdrawals last. Our lesson on{" "}
                <Link to="/learn/fire-movement-basics" className={calcLinkClass}>
                  FIRE movement basics
                </Link>{" "}
                covers the ideas behind it.
              </p>
            </CalcSection>

            <CalcSection title="Key FIRE concepts">
              <CalcBenefitGrid
                items={[
                  { title: "The 4% rule", text: "Based on historical U.S. market data (the \"Trinity Study\"), a 4% initial withdrawal rate, adjusted for inflation each year, has historically survived most 30-year periods — though it's a guideline, not a guarantee, especially for retirements longer than 30 years." },
                  { title: "Savings rate over income", text: "Time to FIRE depends far more on what percentage of income you save than on how much you earn — a high earner who spends most of it reaches FIRE later than a moderate earner saving 40-50% of income." },
                  { title: "Lean, Fat, and Coast FIRE", text: "Variants exist for different lifestyles: Lean FIRE targets a minimal expense base, Fat FIRE targets a more comfortable one, and Coast FIRE means you've saved enough that compounding alone will reach your number without further contributions — even if you keep working." },
                  { title: "Sequence of returns risk", text: "Retiring right before a market downturn is far riskier than retiring right before an upturn, even with an identical average return over time — a real risk that a steady return hides. The Real markets view above shows how much the start year alone can change things." },
                ]}
              />
            </CalcSection>

            <RelatedLinks />

            <VerdictFAQ items={FAQ_ITEMS} className="border-t border-[#111814]/10 pt-10 dark:border-[#eef1ec]/10" />
          </div>
        </div>
      </div>
    </>
  );
}
