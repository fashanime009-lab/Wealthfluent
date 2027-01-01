import { Link } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { formatCurrency } from "../utils/currency";
import useDefaultableField, { useAssumptionField, useFieldBounds } from "@/hooks/useDefaultableField";
import { assumptionsFor, defaultFor } from "@/data/calculatorDefaults";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import SliderField from "@/components/calculators/SliderField";
import BasketScene from "@/components/inflation/BasketScene";
import KeepingUp from "@/components/inflation/KeepingUp";
import OwnPrices from "@/components/inflation/OwnPrices";
import PriceStage from "@/components/inflation/PriceStage";
import PriceTable from "@/components/inflation/PriceTable";
import BudgetOffer from "@/components/plan/BudgetOffer";
import { card, green, ink, muted } from "@/components/plan/styles";
import { currencies } from "@/data/currencies";
import { costIn, priceRows } from "@/services/calculators/inflation";
import CalcSection from "@/components/calculators/CalcSection";
import CalcTable from "@/components/calculators/CalcTable";
import { calcLinkClass, calcStrongClass } from "@/components/calculators/calcStyles";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";

// What a budget spends in a month is the usual thing to ask this about.
const spendingOf = (budget) => (budget.spending > 0 ? { amount: budget.spending } : {});

const FAQ_ITEMS = [
  { q: "What is a typical inflation rate?", a: "Inflation rates vary by country and over time. Many developed economies have historically targeted around 2%, while emerging economies may experience higher inflation rates. However, inflation can vary significantly based on economic conditions." },
  { q: "How does inflation affect my savings?", a: "Inflation reduces the purchasing power of your savings. If your savings earn a return lower than inflation, your real wealth decreases over time. This is why it's important to invest in assets that beat inflation." },
  { q: "Which investments beat inflation?", a: "Historically, equities (stocks), real estate, and gold have beaten inflation over the long term. Fixed deposits and bonds typically offer returns that may or may not beat inflation depending on the interest rate environment." },
  { q: "Should I use the same inflation rate for every goal?", a: "No — healthcare and education costs have historically risen faster than general inflation in many economies. Use a higher rate for those specific goals rather than one blanket assumption across your entire plan." },
  { q: "What is India's inflation target?", a: "The Reserve Bank of India targets consumer price inflation of 4%, with a tolerance band of 2% to 6%. Actual inflation moves around that target from year to year, and many long-term financial plans in India assume about 6% to stay on the safe side." },
  { q: "How do I protect my money from inflation?", a: "Keep only what you need for emergencies and near-term spending in cash and deposits, and invest money for goals more than five years away in assets that have historically outpaced inflation, such as a diversified equity fund. Check your plan every year and raise savings as your income grows." },
];

export default function InflationCalculatorPage() {
  const { settings } = useSettings();
  const { currency } = settings;
  const [amount, setAmount] = useDefaultableField("inflation", "cost");
  const [rate, setRate] = useAssumptionField("inflation");
  const [years, setYears] = useDefaultableField("inflation", "years");
  const costBounds = useFieldBounds("inflation", "cost");
  const rateBounds = useFieldBounds("inflation", "inflationRate");
  const yearsBounds = useFieldBounds("inflation", "years");

  const fmt = (v) => formatCurrency(v, currency);
  const money = currencies.find((c) => c.code === currency);
  const { inflation, equityReturn } = assumptionsFor(currency);
  const inputs = { amount, rate, years };
  const futureCost = costIn(inputs);

  // Worked examples, at this currency's own default amount and inflation
  // assumption (the copy used to say 6% for every currency).
  const exampleToday = defaultFor("inflation", "cost", currency);
  const example10yr = Math.round(exampleToday * Math.pow(1 + inflation / 100, 10));
  const example20yr = Math.round(exampleToday * Math.pow(1 + inflation / 100, 20));
  const tableRates = [3, 6, 9];
  const tableYears = [5, 10, 20, 30];
  const costRows = tableYears.map((y) => [
    `${y} years`,
    ...tableRates.map((rate) => fmt(Math.round(exampleToday * Math.pow(1 + rate / 100, y)))),
  ]);

  return (
    <>
      <Seo
        title="Inflation Calculator: What Your Money Will Be Worth"
        description="Calculate the impact of inflation on your money: how much you'll need in future to cover today's expenses, and what your savings will really be worth."
        path="/inflation-calculator"
        keywords="inflation calculator, purchasing power, future cost, inflation impact, financial planning"
        jsonLd={[
        calculatorSchema({
          name: "Inflation Calculator",
          description: "Calculate the impact of inflation on your money: how much you'll need in future to cover today's expenses, and what your savings will really be worth.",
          path: "/inflation-calculator",
        }),
        faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        howToSchema({
          name: "How to Use the Inflation Calculator",
          description: "See how inflation erodes the purchasing power of your money and what today's expenses will cost in the future.",
          steps: [
            { name: "Enter your current expense amount", text: "Enter today's price or spending in the Amount today field." },
            { name: "Enter the annual inflation rate", text: "Enter your assumed annual inflation rate as a percentage in the Prices rise each year by field." },
            { name: "Enter the time period", text: "Enter how many years ahead you want to project in the Time field." },
            { name: "View your result instantly", text: "The calculator instantly shows the future cost and what the same money will still buy." },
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
              <span className={`inline-flex rounded-full bg-[#047857]/10 px-3.5 py-1.5 text-[13px] font-semibold dark:bg-[#34d399]/12 ${green}`}>Investing · works worldwide</span>
              <h1 className={`font-display mt-4 text-[clamp(38px,5.4vw,60px)] font-extrabold leading-[1.02] tracking-[-0.035em] ${ink}`}>
                Inflation <span className={green}>Calculator</span>
              </h1>
              <p className="mt-4 max-w-[58ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                See what today&apos;s spending will cost later, what your money will still buy, and whether your savings are keeping up.
              </p>
            </div>
            <BasketScene amount={exampleToday} fmt={fmt} />
          </div>

          <BudgetOffer
            read={spendingOf}
            values={{ amount }}
            onUse={(patch) => setAmount(patch.amount)}
            hint="Want to see it with your own monthly spending?"
            describe={(b) => ({ title: `Your budget spends ${fmt(b.spending)} a month.`, note: "See what the same month will cost later." })}
          />

          <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
            <div className="space-y-5 lg:space-y-6">
              <div className={`space-y-7 p-6 sm:p-7 ${card}`}>
                <SliderField label="Amount today" value={amount} onChange={setAmount} {...costBounds} format={fmt} hint="A price, a month's spending, or money you've put by." />
                <SliderField label="Prices rise each year by" value={rate} onChange={setRate} {...rateBounds} suffix="%" hint="Sample value. Enter your own." />
                <SliderField label="Time" value={years} onChange={setYears} {...yearsBounds} suffix={years === 1 ? " yr" : " yrs"} />
              </div>
              {amount > 0 && <KeepingUp amount={amount} rate={rate} years={years} shares={equityReturn} fmt={fmt} />}
            </div>
            <div className="lg:sticky lg:top-24">
              <PriceStage amount={amount} rate={rate} years={years} symbol={money?.symbol} fmt={fmt} />
              {amount > 0 && (
                <div className="mt-4">
                  <PostResultPrompt label="Future cost" value={fmt(futureCost)} route="/inflation-calculator" />
                </div>
              )}
            </div>
          </div>

          {amount > 0 && (
            <div className="mt-6 space-y-5 lg:space-y-6">
              <OwnPrices amount={amount} rate={rate} years={years} onUse={setRate} symbol={money?.symbol} locale={money?.locale} fmt={fmt} />
              <PriceTable rows={priceRows(inputs)} amount={amount} fmt={fmt} />
            </div>
          )}
          <p className={`mt-6 max-w-[80ch] text-[12.5px] leading-5 ${muted}`}>
            The steady views assume the same inflation rate every year. Real inflation varies from year to year and differs by
            what you buy, so treat the result as an estimate.
          </p>

          {/* SEO Content */}
          <div className="mt-16">

            <CalcSection title="What Is an Inflation Calculator?">
              <p>
                An Inflation Calculator helps you understand how inflation erodes the purchasing power of your money over time. It calculates the future cost of today's expenses based on the expected annual inflation rate and time period, helping you plan your finances more effectively.
              </p>
            </CalcSection>

            <CalcSection title="How Is Future Cost Calculated?">
              <p>
                This calculator applies the same compounding formula used for
                investment growth, just in reverse — prices grow instead of money:
              </p>
              <p className="font-mono-tech border border-[#111814]/12 px-4 py-3 text-[13px] tabular-nums text-[#111814] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]">
                Future Cost = Current Cost × (1 + Inflation Rate/100)^Years
              </p>
              <p>
                At {inflation}% annual inflation, something costing {fmt(exampleToday)} today costs
                roughly {fmt(example10yr)} in 10 years and {fmt(example20yr)} in 20 years — which is why
                money in a savings account earning less than inflation is losing real value
                every year, even while the account balance keeps growing. Healthcare
                and education costs in particular have historically outpaced
                general inflation, so goals tied to either deserve a higher
                assumed rate than everyday expenses.
              </p>
            </CalcSection>

            <CalcSection title="Future cost at different inflation rates">
              <p>
                Small differences in the inflation rate add up over decades. Here's what {fmt(exampleToday)} of
                spending today would cost later:
              </p>
              <CalcTable
                caption={`Future cost of ${fmt(exampleToday)} of today's spending`}
                columns={["Years from now", ...tableRates.map((rate) => `At ${rate}% a year`)]}
                rows={costRows}
              />
              <p>
                A quick check: divide 72 by the inflation rate to see how many years it takes prices to double. At
                3% it's about 24 years, at 6% about 12, and at 9% about 8.
              </p>
            </CalcSection>

            <CalcSection title="What inflation rate should you use?">
              <p>
                Central banks publish targets that make a sensible starting point. The Reserve Bank of India
                targets consumer price inflation of <strong className={calcStrongClass}>4%, within a band of 2% to 6%</strong>,
                and the US Federal Reserve, the European Central Bank and the Bank of England target about 2%.
                Actual inflation moves around these targets, and long-term plans often assume a little more to stay
                on the safe side.
              </p>
              <p>
                Your personal inflation can differ from the official figure, because it depends on what you buy.
                School and college fees and medical costs have tended to rise faster than general prices, so use a
                higher rate for those goals. Lifestyle creep, spending more as you earn more, raises your costs too,
                even though it isn't inflation.
              </p>
            </CalcSection>

            <CalcSection title="How to beat inflation">
              <p>
                Money only grows in real terms if it earns more than inflation after tax. Cash and savings accounts
                usually don't, which is fine for an emergency fund but costly for long-term goals. Investments that
                have historically outpaced inflation over long periods, such as a diversified equity fund, suit goals
                more than five years away. Your real return is roughly your return minus inflation; the{" "}
                <Link to="/rate-of-return-calculator" className={calcLinkClass}>
                  Rate of Return Calculator
                </Link>{" "}
                works it out exactly.
              </p>
              <p>
                For planning, the{" "}
                <Link to="/goal-sip" className={calcLinkClass}>
                  Goal SIP Calculator
                </Link>{" "}
                turns an inflated goal into a monthly investment, and the{" "}
                <Link to="/retirement-calculator" className={calcLinkClass}>
                  Retirement Calculator
                </Link>{" "}
                shows your corpus in today's money. Our lesson on{" "}
                <Link to="/learn/understanding-inflation" className={calcLinkClass}>
                  understanding inflation
                </Link>{" "}
                covers the basics.
              </p>
            </CalcSection>

            <CalcSection title="How to Use This Calculator">
              <ol className="list-decimal space-y-2 pl-5">
                <li>Enter a price, a month's spending, or money you've put by.</li>
                <li>Set the expected annual inflation rate (historical inflation rates vary by country and economic conditions).</li>
                <li>Choose the time period (years) for which you want to calculate the future cost.</li>
                <li>Switch between what it will cost and what your money will buy, and check your own inflation below.</li>
              </ol>
            </CalcSection>

            <CalcSection title="Why Inflation Planning Matters">
              <CalcBenefitGrid
                items={[
                  { title: "Retirement Planning", text: "Inflation significantly impacts retirement savings. What seems adequate today may not be sufficient in 20-30 years." },
                  { title: "Goal-Based Investing", text: "When saving for long-term goals like children's education or buying a home, always account for inflation to avoid shortfalls." },
                  { title: "Investment Strategy", text: "Understanding inflation helps you choose investments that can beat inflation and grow your real wealth." },
                  { title: "Budgeting", text: "Regular expense reviews and inflation adjustments help maintain your standard of living over time." },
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
