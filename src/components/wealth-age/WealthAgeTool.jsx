import { useSettings } from "@/context/SettingsContext";
import { SITE_URL } from "@/components/seo/Seo";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import SliderField from "@/components/calculators/SliderField";
import BudgetOffer from "@/components/plan/BudgetOffer";
import PlanLevers from "@/components/plan/PlanLevers";
import { card, ink, muted } from "@/components/plan/styles";
import { inYears } from "@/components/plan/time";
import ShareResult from "@/components/share/ShareResult";
import { drawStatShareCard } from "@/components/share/drawStatShareCard";
import { defaultFor } from "@/data/calculatorDefaults";
import { useDefaultableObjectCustom, useFieldBounds } from "@/hooks/useDefaultableField";
import { calculateWealthAge, waysToLower, wealthAgeParts } from "@/services/calculators/wealthAge";
import { wealthAgePatch } from "@/services/tools/budgetLink";
import { formatCurrency } from "@/utils/currency";
import RealPeople from "./RealPeople";
import WealthAgeStage from "./WealthAgeStage";

const FIELDS = ["age", "monthlyIncome", "monthlySavings", "investments", "debt", "monthlyExpenses"];
const younger = (n) => `${n} year${n === 1 ? "" : "s"} younger`;

function leversFrom(steps, inputs, fmt, set) {
  const basis = inputs.monthlyIncome > 0 ? "a year's income" : "a year's spending";
  return steps.map((s) => ({
    result: younger(s.years),
    apply: () => set(s.change),
    ...{
      save: () => ({ label: `Save ${fmt(s.more)} more a month`, note: `That's ${fmt(s.amount)} a month, ${s.rate}% of your income.` }),
      debt: () => ({ label: `Clear ${fmt(s.amount)} of debt`, note: "So you no longer owe more than you have." }),
      worth: () => ({
        label: `Grow your net worth by ${fmt(s.amount)}`,
        note: `To reach ${basis}. ${s.months === null ? "You aren't saving anything towards it yet." : s.months <= 600 ? `At what you save now that takes ${inYears(s.months)}, before any growth.` : "At what you save now that takes over 50 years."}`,
      }),
    }[s.key](),
  }));
}

/**
 * The Wealth Age Calculator on its own page. Guide pages embed the simpler
 * WealthAgeCalculator instead; both use the same sums.
 */
export default function WealthAgeTool() {
  const { settings } = useSettings();
  const { currency } = settings;
  const fmt = (v) => formatCurrency(v, currency);
  const [inputs, setInputs] = useDefaultableObjectCustom((code) => Object.fromEntries(FIELDS.map((f) => [f, defaultFor("wealthAge", f, code)])));
  const bounds = {
    age: useFieldBounds("wealthAge", "age"),
    monthlyIncome: useFieldBounds("wealthAge", "monthlyIncome"),
    monthlySavings: useFieldBounds("wealthAge", "monthlySavings"),
    investments: useFieldBounds("wealthAge", "investments"),
    debt: useFieldBounds("wealthAge", "debt"),
    monthlyExpenses: useFieldBounds("wealthAge", "monthlyExpenses"),
  };
  const set = (change) => setInputs((now) => ({ ...now, ...change }));
  const money = (name, label, hint) => <SliderField label={label} value={inputs[name]} onChange={(v) => set({ [name]: v })} {...bounds[name]} format={fmt} hint={hint} />;

  const result = calculateWealthAge(inputs);
  const levers = leversFrom(waysToLower(inputs), inputs, fmt, set);
  const { age } = inputs;
  const { wealthAge, wealthScore, personality } = result;
  const gap = age - wealthAge;
  const years = (n) => `${n} ${n === 1 ? "year" : "years"}`;
  const line =
    gap > 0
      ? `${years(gap)} ahead of my real age of ${age}. Wealth score ${wealthScore}/100.`
      : gap < 0
        ? `My real age is ${age}. Wealth score ${wealthScore}/100, and working on it.`
        : `Right on track for my age. Wealth score ${wealthScore}/100.`;

  return (
    <>
      <BudgetOffer
        read={wealthAgePatch}
        values={inputs}
        onUse={set}
        hint="Not sure what you save each month?"
        describe={(b) => ({ title: `Your budget has ${fmt(b.income)} coming in each month.`, note: "Use its income, savings, investments and loans here. You only add your age." })}
      />
      <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
        <div className={`space-y-7 p-6 sm:p-7 ${card}`}>
          <SliderField label="Your age" value={age} onChange={(v) => set({ age: v })} {...bounds.age} suffix=" yrs" />
          {money("monthlyIncome", "Monthly income", "What reaches your account, after tax.")}
          {inputs.monthlyIncome === 0 && money("monthlyExpenses", "Monthly spending", "With no income, your net worth is compared with a year of this.")}
          {money("monthlySavings", "Monthly savings", "Everything you put aside, SIPs and extra loan payments too.")}
          {money("investments", "Investments", "Savings, deposits, funds and shares.")}
          {money("debt", "Debt", "If you count your home loan here, count the home above.")}
        </div>
        <div className="space-y-4 lg:sticky lg:top-24">
          <WealthAgeStage inputs={inputs} result={result} parts={wealthAgeParts(inputs)} fmt={fmt} />
          <PostResultPrompt label="Wealth age" value={String(wealthAge)} route="/wealth-age-calculator" />
        </div>
      </div>
      <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
        {levers.length ? (
          <PlanLevers title="Make your money younger" intro="Each one by itself, worked out on your numbers." levers={levers} />
        ) : (
          <div className={`p-5 sm:p-7 ${card}`}>
            <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Make your money younger</h2>
            <p className={`mt-2 text-[14px] leading-6 ${muted}`}>{result.savingsRate >= 40 ? "Nothing left to do here. You save 40% or more and have at least a year put away, which is as young as this score goes." : "Enter an income or your spending to see what would change it."}</p>
          </div>
        )}
        <div className="space-y-5 lg:space-y-6">
          <RealPeople age={age} netWorth={result.netWorth} currency={currency} fmt={fmt} />
          {/* The card and link carry the ages and score only, never money. */}
          <ShareResult
            title="Share your wealth age"
            privacyNote="The card and link share your financial age, real age and score only, never your income, savings or debts."
            shareUrl={`${SITE_URL}/wealth-age-calculator`}
            shareText={`My financial age is ${wealthAge} (I'm ${age}). What's yours?`}
            drawCard={(ctx, size) =>
              drawStatShareCard(ctx, size, {
                eyebrow: "Wealth age",
                big: String(wealthAge),
                bigSub: "my financial age",
                line,
                source: `${personality}. A motivational score from savings rate, net worth and investments.`,
                cta: "What's your financial age? Free, 2 minutes, no signup",
              })
            }
            fileName="finaiw-wealth-age.png"
            analyticsContext="wealth_age"
          />
        </div>
      </div>
    </>
  );
}
