import { useState } from "react";
import { Link } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { formatCurrency } from "../utils/currency";
import { sipFutureValue } from "@/utils/projections";
import { assumptionsFor, defaultFor } from "@/data/calculatorDefaults";
import useDefaultableField, { useAssumptionField, useFieldBounds } from "@/hooks/useDefaultableField";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import SliderField from "@/components/calculators/SliderField";
import BudgetOffer from "@/components/plan/BudgetOffer";
import { retirementPatch } from "@/services/tools/budgetLink";
import PlanLevers from "@/components/plan/PlanLevers";
import { card, green, ink, muted } from "@/components/plan/styles";
import HourglassScene from "@/components/retire/HourglassScene";
import RetireStage from "@/components/retire/RetireStage";
import RetireTable from "@/components/retire/RetireTable";
import MoreInputs from "@/components/verdict/MoreInputs";
import { earliestRetirement, monthlyNeeded, mostSpending, planRetirement } from "@/services/calculators/retire";
import CalcSection from "@/components/calculators/CalcSection";
import CalcTable from "@/components/calculators/CalcTable";
import { calcLinkClass, calcStrongClass } from "@/components/calculators/calcStyles";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";

const FAQ_ITEMS = [
  { q: "When should I start retirement planning?", a: "As early as you can. Money invested in your twenties has decades longer to compound than money invested in your forties, so starting early means a much smaller monthly amount reaches the same corpus. Even a small start, increased each year, beats waiting until you can afford a large amount." },
  { q: "How much retirement corpus is enough?", a: "A common rule is 25 times your yearly expenses at retirement, which comes from the 4% rule. Where inflation is higher, as in India, a more cautious 30 times or more is often used. Work out your expenses in future money first, because prices will be much higher by the time you retire." },
  { q: "What is the 4% rule in retirement?", a: "The 4% rule comes from US research on historical market returns. It suggests withdrawing 4% of your corpus in the first year of retirement and raising that amount with inflation each year, with a good chance the money lasts about 30 years. It's a starting point, not a guarantee, and a lower rate is safer for longer retirements or higher inflation." },
  { q: "Does this calculator account for inflation?", a: "Yes. Your spending is raised with inflation every year, and the corpus is shown both as the actual amount your account will hold and in today's money, so you can see what it will really buy. You can change the inflation rate." },
  { q: "Should my SIP amount stay fixed until retirement?", a: "Not necessarily. A step-up SIP that rises with your income each year usually reaches a much larger corpus than a flat SIP of the same starting amount, because each increase still gets years of compounding before you retire." },
  { q: "What return should I assume for retirement planning?", a: "Use a long-term average for your actual mix of investments, and stay conservative. An all-equity portfolio has historically earned more than a mix with bonds or fixed deposits, but with bigger swings, and most people shift towards safer assets as retirement approaches. Try a rate one or two points lower than your best guess to see how much the plan depends on it." },
];

// Changes that would make the money last, or what there's room for if it does.
function findLevers({ inputs, plan, fmt, bounds, set }) {
  const { lastAge, monthly, spending, step } = inputs;
  const levers = [];
  const lasts = (change) => {
    const next = planRetirement({ ...inputs, ...change });
    return next.lasts ? `Lasts past ${lastAge}` : `Lasts until ${Math.floor(next.lastsUntil + 1e-9)}`;
  };
  const needed = monthlyNeeded(inputs);
  const enough = needed === null ? null : Math.ceil(needed / bounds.monthly.step - 1e-9) * bounds.monthly.step;
  const spendStep = bounds.spending.step / 5;
  const most = mostSpending(inputs);
  const room = most === null ? null : Math.floor(most / spendStep + 1e-9) * spendStep;
  const early = earliestRetirement(inputs);

  if (!plan.lasts) {
    if (enough !== null && enough <= bounds.monthly.max) levers.push({ label: `Invest ${fmt(enough)} a month`, result: lasts({ monthly: enough }), note: `${fmt(enough - monthly)} more than now.`, apply: () => set.monthly(enough) });
    if (step < 10 && plan.from > inputs.age && monthly > 0) levers.push({ label: "Invest 10% more every year", result: lasts({ step: 10 }), note: `Start with ${fmt(monthly)} a month and raise it as your pay goes up.`, apply: () => set.step(10) });
    if (early !== null && early > plan.from && early <= bounds.retireAge.max) levers.push({ label: `Retire at ${early}`, result: lasts({ retireAge: early }), note: `${early - plan.from} ${early - plan.from === 1 ? "year" : "years"} later.`, apply: () => set.retireAge(early) });
    if (room > 0 && room < spending) levers.push({ label: `Spend ${fmt(room)} a month instead`, result: lasts({ spending: room }), note: `${fmt(spending - room)} a month less, in today's money.`, apply: () => set.spending(room) });
    return levers;
  }
  if (early !== null && early < plan.from && early >= bounds.retireAge.min) levers.push({ label: `Retire at ${early}`, result: `${plan.from - early} ${plan.from - early === 1 ? "year" : "years"} earlier, and it still lasts past ${lastAge}`, note: "With nothing to spare, so treat it as the edge.", apply: () => set.retireAge(early) });
  if (room > spending) levers.push({ label: `Spend ${fmt(room)} a month`, result: `${fmt(room - spending)} more a month, and it still lasts past ${lastAge}`, note: "In today's money, with nothing to spare.", apply: () => set.spending(room) });
  if (enough !== null && enough < monthly) levers.push({ label: `Invest ${fmt(enough)} a month`, result: `${fmt(monthly - enough)} less a month, and it still lasts past ${lastAge}`, note: "The least that works at these returns.", apply: () => set.monthly(enough) });
  return levers;
}

const fromBudget = (retired, fmt) => (budget) => {
  const { monthly, spending } = retirementPatch(budget, retired);
  return {
    title: monthly
      ? `Your budget invests ${fmt(monthly)} a month for the long term${spending ? ` and spends ${fmt(spending)}` : ""}.`
      : `Your budget spends ${fmt(spending)} a month${retired ? "" : ", with nothing invested for the long term yet"}.`,
    note: [
      budget.loans > 0 && `That leaves out ${fmt(budget.loans)} of loan payments, which are usually over by then.`,
      budget.unclear && `"${budget.unclear}" is counted as spending. Take it off if you'll own your home by then.`,
    ]
      .filter(Boolean)
      .join(" "),
  };
};

export default function RetirementCalculatorPage() {
  const [age, setAge] = useDefaultableField("retirement", "age");
  const [retireAge, setRetireAge] = useDefaultableField("retirement", "retireAge");
  const [lastAgeSet, setLastAge] = useDefaultableField("retirement", "lastAge");
  const [saved, setSaved] = useDefaultableField("retirement", "saved");
  const [monthly, setMonthly] = useDefaultableField("retirement", "monthly");
  const [spending, setSpending] = useDefaultableField("retirement", "spending");
  const [pension, setPension] = useDefaultableField("retirement", "pension");
  const [step, setStep] = useState(0);
  const [rate, setRate] = useAssumptionField("equityReturn");
  const [rateAfter, setRateAfter] = useAssumptionField("retirementReturn");
  const [prices, setPrices] = useAssumptionField("inflation");
  const bounds = {
    age: useFieldBounds("retirement", "age"),
    retireAge: useFieldBounds("retirement", "retireAge"),
    lastAge: useFieldBounds("retirement", "lastAge"),
    saved: useFieldBounds("retirement", "saved"),
    monthly: useFieldBounds("retirement", "monthly"),
    spending: useFieldBounds("retirement", "spending"),
    pension: useFieldBounds("retirement", "pension"),
    rate: useFieldBounds("retirement", "annualReturn"),
    rateAfter: useFieldBounds("retirement", "returnAfter"),
  };
  const { settings } = useSettings();
  const { inflation, equityReturn } = assumptionsFor(settings.currency);

  // At least one year of retirement to plan for.
  const lastAge = Math.max(lastAgeSet, Math.max(age, retireAge) + 1);
  const inputs = { age, retireAge, lastAge, saved, monthly, step, spending, pension, rate, rateAfter, inflation: prices };
  const plan = planRetirement(inputs);

  // Shared, currency-aware formatter (lakh/crore grouping for INR).
  const fmt = (v) => formatCurrency(v, settings.currency);
  const levers = findLevers({ inputs, plan, fmt, bounds, set: { monthly: setMonthly, step: setStep, retireAge: setRetireAge, spending: setSpending } });
  const retired = retireAge <= age;
  // Worked examples start from this currency's own default monthly amount
  // (₹15,000, $1,000, ...), so every figure is a realistic size locally.
  const exampleMonthly = defaultFor("retirement", "monthly", settings.currency);
  const exampleCorpus = Math.round(sipFutureValue(exampleMonthly, 25, equityReturn));

  // "How much do you need": today's monthly expenses grown by inflation.
  // Expenses of about 3⅓ times the monthly investment (₹50,000 against
  // ₹15,000), rounded to two significant figures.
  const exampleExpenses = Number((exampleMonthly * (10 / 3)).toPrecision(2));
  const futureMonthlyExpenses = exampleExpenses * Math.pow(1 + inflation / 100, 25);
  const target25x = Math.round(futureMonthlyExpenses * 12 * 25);
  const target30x = Math.round(futureMonthlyExpenses * 12 * 30);

  // Growth table, at this currency's long-run equity assumption.
  const tableYears = [15, 20, 25, 30];
  const tableAmounts = [exampleMonthly / 2, exampleMonthly, exampleMonthly * 2];
  const growthRows = tableAmounts.map((amount) => [
    `${fmt(amount)} a month`,
    ...tableYears.map((y) => fmt(Math.round(sipFutureValue(amount, y, equityReturn)))),
  ]);

  // Starting five years later with the same monthly amount.
  const onTimeCorpus = sipFutureValue(exampleMonthly, 25, equityReturn);
  const lateCorpus = sipFutureValue(exampleMonthly, 20, equityReturn);
  const lateMonthlyNeeded = Math.round(onTimeCorpus / sipFutureValue(1, 20, equityReturn));

  return (
    <>
      <Seo
        title="Retirement Calculator: How Big Will Your Corpus Be? (Free)"
        appendSiteName={false}
        description="Enter your monthly investment, expected return and years to retirement. See your retirement corpus, how much is pure returns, and what it buys after inflation."
        path="/retirement-calculator"
        keywords="retirement calculator, retirement planning, retirement corpus, pension planning"
        jsonLd={[
          calculatorSchema({
            name: "Retirement Calculator",
            description: "Enter your monthly investment, expected return and years to retirement. See your retirement corpus, how much is pure returns, and what it buys after inflation.",
            path: "/retirement-calculator",
          }),
          faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
          howToSchema({
            name: "How to Use the Retirement Calculator",
            description: "Project the retirement corpus a monthly investment builds, based on your expected return and years invested.",
            steps: [
              { name: "Enter your monthly investment", text: "Enter how much you plan to invest every month in the Monthly investment field, and anything you have saved so far." },
              { name: "Enter your age and when you'll retire", text: "Enter your age in the Your age field and the age you want to stop working in the Retire at field." },
              { name: "Enter what you'll spend", text: "Enter what you expect to spend each month once retired, at today's prices. Returns and inflation can be changed under Pension, returns and inflation." },
              { name: "View your result instantly", text: "The calculator instantly shows your estimated retirement corpus, what it is worth in today's money, and the age your money would last to." },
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
                Retirement <span className={green}>Calculator</span>
              </h1>
              <p className="mt-4 max-w-[58ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                See how big your retirement corpus will be, and the part that matters more: whether it lasts as long as you do.
              </p>
            </div>
            <HourglassScene monthly={exampleMonthly} fmt={fmt} />
          </div>

          <BudgetOffer
            read={(budget) => retirementPatch(budget, retired)}
            values={{ monthly, spending }}
            describe={fromBudget(retired, fmt)}
            onUse={(patch) => {
              if (patch.monthly) setMonthly(patch.monthly);
              if (patch.spending) setSpending(patch.spending);
            }}
            hint="Not sure what you spend or can invest?"
          />

          <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
            <div className={`p-6 sm:p-7 ${card}`}>
              <div className="space-y-7">
                <SliderField label="Your age" value={age} onChange={setAge} {...bounds.age} />
                <SliderField label="Retire at" value={retireAge} onChange={setRetireAge} {...bounds.retireAge} hint={retired ? "Already retired, so the plan starts with what you have today." : undefined} />
                <SliderField label="Saved so far" value={saved} onChange={setSaved} {...bounds.saved} format={fmt} />
                {!retired && <SliderField label="Monthly investment" value={monthly} onChange={setMonthly} {...bounds.monthly} format={fmt} />}
                <SliderField label="Monthly spending once retired" value={spending} onChange={setSpending} {...bounds.spending} format={fmt} hint="At today's prices. We raise it with inflation for you." />
              </div>
              <div className="mt-7">
                <MoreInputs title="Pension, returns and inflation" summary={`${rate}% while you work, ${rateAfter}% after, prices up ${prices}% a year, plan to ${lastAge}`}>
                  <SliderField label="Monthly pension or rent" value={pension} onChange={setPension} {...bounds.pension} format={fmt} hint="Income you'll have once retired that rises with prices, in today's money." />
                  <SliderField label="Plan until age" value={lastAge} onChange={setLastAge} {...bounds.lastAge} />
                  {!retired && <SliderField label="Raise the investment every year by" value={step} onChange={setStep} min={0} max={25} step={1} suffix="%" />}
                  {!retired && <SliderField label="Expected annual return" value={rate} onChange={setRate} {...bounds.rate} suffix="%" hint="Sample value. Enter your own." />}
                  <SliderField label="Return a year once retired" value={rateAfter} onChange={setRateAfter} {...bounds.rateAfter} suffix="%" hint="Usually lower, because most people move to safer investments." />
                  <SliderField label="Prices rise each year by" value={prices} onChange={setPrices} min={0} max={15} step={0.5} suffix="%" />
                </MoreInputs>
              </div>
            </div>
            <div className="lg:sticky lg:top-24">
              <RetireStage plan={plan} inputs={inputs} fmt={fmt} />
              {plan.corpus > 0 && (
                <div className="mt-4">
                  <PostResultPrompt label="Estimated retirement corpus" value={`${fmt(plan.corpus)}, lasts ${plan.lasts ? `past ${lastAge}` : `until ${Math.floor(plan.lastsUntil + 1e-9)}`}`} route="/retirement-calculator" />
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-5 lg:space-y-6">
            <PlanLevers
              title={plan.lasts ? "What you have room for" : "What would make it last"}
              intro="One change at a time, worked out on your plan."
              levers={levers}
            />
            {(plan.corpus > 0 || plan.lasts) && <RetireTable rows={plan.rows} from={plan.from} fmt={fmt} />}
          </div>
          <Link to="/annual-retirement-income" className={`mt-6 inline-flex min-h-11 items-center text-[14.5px] font-bold underline decoration-current/30 underline-offset-4 ${green}`}>
            See the yearly income this corpus can pay →
          </Link>
          <p className={`mt-3 max-w-[80ch] text-[12.5px] leading-5 ${muted}`}>
            Please note that these calculators are for illustrations only and do not represent actual returns.
            Stock market returns are not fixed and cannot be predicted with certainty. Tax is not included.
          </p>

          <div className="mt-16">

            <CalcSection title="What is retirement planning?">
              <p>
                Retirement planning means working out how much money you'll need once your salary stops, and
                building that amount while you're still earning. It comes down to three numbers: what you'll spend
                each year in retirement, how many years that money has to last, and how much you need to invest
                each month to get there.
              </p>
              <p>
                This calculator works through all three: what your monthly investment grows to by the time you
                retire, the corpus you'll need, and how long the money lasts. The section below explains a quick way
                to estimate the corpus yourself.
              </p>
            </CalcSection>

            <CalcSection title="How is your retirement corpus calculated?">
              <p>This calculator projects a monthly SIP forward using the future value of an annuity, with each payment made at the start of the month:</p>
              <p className="font-mono-tech border border-[#111814]/12 px-4 py-3 text-[13px] tabular-nums text-[#111814] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]">
                FV = SIP × [((1 + r)^n − 1) / r] × (1 + r)
              </p>
              <p>
                Here <strong className={calcStrongClass}>SIP</strong> is your monthly
                investment, <strong className={calcStrongClass}>r</strong> is the monthly
                expected return, and <strong className={calcStrongClass}>n</strong> is the total
                number of months until retirement. A {fmt(exampleMonthly)} monthly SIP at {equityReturn}% annual return over 25 years grows
                to about {fmt(exampleCorpus)}. Most of that comes from compounding on earlier contributions, not the
                contributions themselves, which is why starting a decade earlier matters more than investing a
                larger amount later.
              </p>
            </CalcSection>

            <CalcSection title="How much do you need to retire?">
              <p>
                A common starting point is <strong className={calcStrongClass}>25 times your yearly expenses</strong> at
                retirement. It comes from the 4% rule: withdraw 4% of your corpus in the first year, raise the amount
                with inflation each year after that, and the money has historically had a good chance of lasting
                about 30 years. Where inflation runs higher, as it has in India, planners often use a more cautious
                30 times or more.
              </p>
              <p>
                The catch is that your expenses must be in future money. If your household spends {fmt(exampleExpenses)} a
                month today, at {inflation}% inflation that becomes about{" "}
                <strong className={calcStrongClass}>{fmt(Math.round(futureMonthlyExpenses))}</strong> a month in 25 years.
                At 25 times yearly expenses, that's a corpus of about {fmt(target25x)}; at 30 times, about{" "}
                {fmt(target30x)}. Compare that with your result above, and if there's a gap, increase the monthly
                amount, invest for longer, or step the SIP up each year with the{" "}
                <Link to="/step-up-sip-calculator" className={calcLinkClass}>
                  Step-Up SIP Calculator
                </Link>
                .
              </p>
            </CalcSection>

            <CalcSection title="What a monthly investment grows to">
              <p>
                The table shows the corpus a fixed monthly investment builds at {equityReturn}% a year, a long-run
                assumption for a mostly equity portfolio. Notice how the last five years add more than the first
                ten: that's compounding doing most of the work late in the plan.
              </p>
              <CalcTable
                caption={`Corpus at ${equityReturn}% a year, by monthly amount and years invested`}
                columns={["Monthly investment", ...tableYears.map((y) => `${y} years`)]}
                rows={growthRows}
              />
              <p>
                For the amount to invest at each age to stay on track, see{" "}
                <Link to="/blog/how-much-to-save-for-retirement-by-age" className={calcLinkClass}>
                  how much to save for retirement by age
                </Link>
                .
              </p>
            </CalcSection>

            <CalcSection title="Why starting five years earlier matters">
              <p>
                Invest {fmt(exampleMonthly)} a month for 25 years at {equityReturn}% and you'd have about{" "}
                {fmt(Math.round(onTimeCorpus))}. Start five years later with the same amount and you'd have about{" "}
                {fmt(Math.round(lateCorpus))}, roughly {Math.round((1 - lateCorpus / onTimeCorpus) * 100)}% less. To
                catch up in 20 years, you'd need to invest about <strong className={calcStrongClass}>{fmt(lateMonthlyNeeded)}</strong>{" "}
                a month instead. The{" "}
                <Link to="/cost-of-delay-calculator" className={calcLinkClass}>
                  Cost of Delay Calculator
                </Link>{" "}
                shows this for your own numbers.
              </p>
            </CalcSection>

            <CalcSection title="Inflation: what your corpus will really buy">
              <p>
                The corpus this calculator shows is the amount your account will hold in the future. Prices will
                have risen by then, so it buys less than the same amount would today. At {inflation}% inflation,
                prices roughly double every {Math.round(72 / inflation)} years. That's why the result panel also shows
                the corpus in today's money, and why your retirement target should be worked out in future money.
                The{" "}
                <Link to="/inflation-calculator" className={calcLinkClass}>
                  Inflation Calculator
                </Link>{" "}
                shows what any expense will cost in the future.
              </p>
              <p>
                Once you know your corpus, the{" "}
                <Link to="/annual-retirement-income" className={calcLinkClass}>
                  Annual Retirement Income Calculator
                </Link>{" "}
                shows how much it can pay you each year, and the{" "}
                <Link to="/fire-calculator" className={calcLinkClass}>
                  FIRE Calculator
                </Link>{" "}
                checks whether you could stop working early.
              </p>
            </CalcSection>

            <CalcSection title="Benefits of retirement planning">
              <CalcBenefitGrid
                items={[
                  { title: "Financial independence", text: "Retirement planning helps create sustainable long-term financial security and stability." },
                  { title: "Wealth growth", text: "Long-term compounding can significantly increase retirement savings over time." },
                  { title: "Inflation protection", text: "Planning ensures your retirement corpus accounts for rising cost of living and inflation." },
                  { title: "Peace of mind", text: "A well-structured plan reduces financial stress and provides clarity for the future." },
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
