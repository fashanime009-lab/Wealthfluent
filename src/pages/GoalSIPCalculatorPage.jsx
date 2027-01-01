import { Link } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { formatCurrency } from "../utils/currency";
import { useState } from "react";
import useDefaultableField, { useAssumptionField, useDefaultableValue, useFieldBounds } from "@/hooks/useDefaultableField";
import { assumptionsFor, defaultFor } from "@/data/calculatorDefaults";
import { currencies } from "@/data/currencies";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import CalcSection from "@/components/calculators/CalcSection";
import CalcTable from "@/components/calculators/CalcTable";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import SliderField from "@/components/calculators/SliderField";
import { calcLinkClass, calcStrongClass } from "@/components/calculators/calcStyles";
import AddToPlanner from "@/components/goal-sip/AddToPlanner";
import CanPay from "@/components/goal-sip/CanPay";
import GoalSipStage from "@/components/goal-sip/GoalSipStage";
import MountainScene from "@/components/goal-sip/MountainScene";
import HowSure from "@/components/goal-sip/HowSure";
import Waiting from "@/components/goal-sip/Waiting";
import { card, green, ink, muted } from "@/components/plan/styles";
import SipTable from "@/components/sip/SipTable";
import { costOfWaiting, goalInHistory, goalRows, neededFor } from "@/services/calculators/goalSip";
import { freeForGoals, myBudget } from "@/services/tools/budgetLink";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";

// The worked examples in the body copy, from the same engine as the calculator.
const requiredSip = (price, years, rate) => neededFor({ price, years, rate, inflation: 0, saved: 0, step: 0 });

const PRICES = [
  { id: "today", label: "Today's price" },
  { id: "then", label: "Price on the date" },
];

const FAQ_ITEMS = [
  { q: "What if I can't afford the required monthly SIP?", a: "Extend the duration if your goal allows it, start with what you can afford and raise it every year, or split the goal into a smaller near-term target and a larger stretch target. Don't fix the gap by assuming a higher return than your investments can realistically deliver." },
  { q: "Should I increase my SIP every year?", a: "A step-up SIP, raising your contribution each year in line with your income, can shorten how long it takes to reach a goal, or let you start with a smaller monthly amount for the same goal." },
  { q: "Is the expected return guaranteed?", a: "No. This is a planning estimate, not a promise. Market-linked investments carry real risk, and actual returns vary from year to year even if the long-term average ends up close to your assumption." },
  { q: "What expected return should I use?", a: "Match it to how far away the goal is. For goals a few years away, money usually sits in debt funds or deposits, so use a lower return. For goals more than five to seven years away, a mostly equity portfolio is common and a higher long-run return is reasonable, with bigger swings along the way." },
  { q: "Should I adjust my goal for inflation?", a: "Yes, and this calculator does it for you. Enter what the goal costs today and how fast its price rises, and the SIP is sized for the price on the date. If you already know the final amount, choose \"Price on the date\" instead." },
  { q: "How likely am I to reach my goal?", a: "No calculator can promise it, but this one shows how the same plan would have done in real US markets from every start year since 1928, and how much more a month it would have taken to get there 9 times in 10." },
  { q: "Is a lump sum better than a SIP for a goal?", a: "If you already have the money, investing it as a lump sum gives it longer to grow. If you're investing from your monthly income, a SIP is the natural way to do it, and it also spreads your purchases across market ups and downs." },
];

export default function GoalSIPCalculatorPage() {
  const { settings } = useSettings();
  const { currency } = settings;
  const [price, setPrice] = useDefaultableField("goalSip", "target");
  const [asOf, setAsOf] = useState("today");
  const [years, setYears] = useDefaultableField("goalSip", "years");
  const [rate, setRate] = useAssumptionField("equityReturn");
  const [rises, setRises] = useAssumptionField("inflation");
  const [saved, setSaved] = useDefaultableValue(() => 0);
  const [step, setStep] = useState(0);
  // What the visitor can pay: typed, or what their budget has free for goals.
  const [budget] = useState(myBudget);
  const free = budget ? Math.max(0, freeForGoals(budget)) : 0;
  const [typedPay, setPay] = useDefaultableValue(() => null);
  const targetBounds = useFieldBounds("goalSip", "target");
  const yearsBounds = useFieldBounds("goalSip", "years");
  const rateBounds = useFieldBounds("goalSip", "expectedReturn");
  const { inflation, equityReturn } = assumptionsFor(currency);

  const goal = { price, years, rate, inflation: asOf === "today" ? rises : 0, saved, step };
  const needed = neededFor(goal);
  const history = goalInHistory(goal, needed);
  const waits = costOfWaiting(goal);
  const pay = typedPay ?? (free > 0 ? free : Math.round(needed * 0.7));
  const change = (next) => {
    // Keep the amount being tried, so the answer can be seen to work.
    setPay(pay);
    if (next.years !== undefined) setYears(next.years);
    if (next.price !== undefined) setPrice(next.price);
    if (next.step !== undefined) setStep(next.step);
  };

  const fmt = (v) => formatCurrency(v, currency);

  // Worked examples, from this currency's default goal.
  const exampleGoal = defaultFor("goalSip", "target", currency);
  const exampleYears = defaultFor("goalSip", "years", currency);
  const sip10 = requiredSip(exampleGoal, 10, equityReturn);
  const sip15 = requiredSip(exampleGoal, 15, equityReturn);
  const cutPercent = Math.round((1 - sip15 / sip10) * 100);

  const tableRates = [...new Set([Math.max(equityReturn - 5, 1), equityReturn - 2, equityReturn])];
  const tableYears = [3, 5, 10, 15, 20];
  const sipRows = tableYears.map((y) => [`${y} years`, ...tableRates.map((rate) => fmt(Math.round(requiredSip(exampleGoal, y, rate))))]);

  const inflatedGoal = Math.round(exampleGoal * Math.pow(1 + inflation / 100, exampleYears));
  const sipToday = requiredSip(exampleGoal, exampleYears, equityReturn);
  const sipInflated = requiredSip(inflatedGoal, exampleYears, equityReturn);

  return (
    <>
      <Seo
        title="Goal SIP Calculator: Monthly SIP for Any Goal"
        description="Calculate the monthly SIP investment needed to reach your financial goal. Plan your investments with our Goal SIP Calculator."
        path="/goal-sip"
        keywords="goal SIP calculator, SIP planner, mutual fund goal planner, investment calculator"
        jsonLd={[
          calculatorSchema({
            name: "Goal Investment Calculator",
            description: "Calculate the monthly SIP investment needed to reach your financial goal. Plan your investments with our Goal SIP Calculator.",
            path: "/goal-sip",
          }),
          faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
          howToSchema({
            name: "How to Use the Goal SIP Calculator",
            description: "Calculate the monthly SIP investment needed to reach a specific financial goal.",
            steps: [
              { name: "Enter your goal amount", text: "Enter what the goal costs in the What it costs field, and choose whether that is today's price or the price on the date." },
              { name: "Enter the investment duration", text: "Enter how many years you have to invest in the Time field." },
              { name: "Enter the expected rate of return", text: "Enter your expected annual rate of return as a percentage in the Expected return a year field." },
              { name: "View your result instantly", text: "The calculator instantly shows the monthly SIP amount required to reach your goal." },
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
                Goal SIP <span className={green}>Calculator</span>
              </h1>
              <p className="mt-4 max-w-[60ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                Find the monthly SIP that reaches your goal, with its rising price counted in. Then see how often it would have worked in real markets, and what to change if it&apos;s too much.
              </p>
            </div>
            <MountainScene price={exampleGoal} fmt={fmt} />
          </div>

          <div className="mt-8 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
            <div className={`p-6 sm:p-7 ${card}`}>
              <div className="space-y-7">
                <div>
                  <SliderField label="What it costs" value={price} onChange={setPrice} {...targetBounds} format={fmt} />
                  <div className="mt-4 flex gap-1 rounded-full bg-[#111814]/[0.06] p-1 dark:bg-[#eef1ec]/[0.08]" role="group" aria-label="Which price this is">
                    {PRICES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={asOf === p.id}
                        onClick={() => setAsOf(p.id)}
                        className={`h-9 flex-1 rounded-full text-[13px] font-semibold transition ${asOf === p.id ? `bg-[#ffffff] shadow-sm dark:bg-[#24332c] ${ink}` : muted}`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                {asOf === "today" && <SliderField label="Its price rises each year by" value={rises} onChange={setRises} min={0} max={15} step={0.5} suffix="%" hint="Sample value. College and medical costs often rise faster." />}
                <SliderField label="Time" value={years} onChange={setYears} {...yearsBounds} suffix={years === 1 ? " yr" : " yrs"} />
                <SliderField label="Expected return a year" value={rate} onChange={setRate} {...rateBounds} suffix="%" hint={years < 5 ? "Sample value. For a goal this close, a deposit-like return is safer to plan on." : "Sample value. Enter your own."} />
              </div>
              <div className="mt-7 space-y-7 border-t border-[#111814]/10 pt-6 dark:border-[#eef1ec]/10">
                <SliderField label="Saved for it already" value={saved} onChange={setSaved} {...targetBounds} format={fmt} hint="It's counted as growing at the same return." />
                <SliderField label="Raise the SIP every year by" value={step} onChange={setStep} min={0} max={50} step={1} suffix="%" hint="As your pay goes up, for example." />
              </div>
            </div>
            <div className="space-y-4 lg:sticky lg:top-24">
              <GoalSipStage goal={goal} needed={needed} history={history} fmt={fmt} />
              {price > 0 && needed > 0 && (
                <>
                  <PostResultPrompt label="Monthly SIP Amount" value={fmt(needed)} route="/goal-sip" />
                  <AddToPlanner goal={goal} needed={needed} />
                </>
              )}
            </div>
          </div>

          {price > 0 && needed > 0 && (
            <div className="mt-6 space-y-5 lg:space-y-6">
              <CanPay
                goal={goal}
                needed={needed}
                amount={pay}
                setAmount={setPay}
                source={typedPay !== null ? null : free > 0 ? "What your budget has free for goals." : "Example, 70% of what's needed. Enter your own."}
                maxYears={yearsBounds.max}
                onChange={change}
                symbol={currencies.find((c) => c.code === currency)?.symbol}
                fmt={fmt}
              />
              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
                <HowSure history={history} needed={needed} rate={rate} fmt={fmt} />
                {waits.length > 1 && <Waiting waits={waits} fmt={fmt} />}
              </div>
              <SipTable rows={goalRows(goal, needed)} fmt={fmt} />
            </div>
          )}
          <p className={`mt-6 max-w-[80ch] text-[12.5px] leading-5 ${muted}`}>
            Please note that these calculators are for illustrations only and do not represent actual returns. The stock
            market does not have a fixed rate of return and it is not possible to predict the rate of return.
          </p>

          {/* SEO Content */}
          <div className="mt-16">

            <CalcSection title="What Is a Goal SIP Calculator?">
              <p>
                A Goal SIP Calculator works backwards from a target. Instead of asking "what will my SIP grow
                to?", it asks "how much do I need to invest each month to reach this amount by this date?" You
                enter the goal, the number of years until you need the money and the return you expect, and it
                gives you the monthly Systematic Investment Plan (SIP) amount.
              </p>
              <p>
                It suits any goal with a price and a date: a home down payment, a child's education, a car, a
                wedding or a sabbatical. Running one goal at a time also makes it clear which goals your current
                savings can cover and which need more time or money.
              </p>
            </CalcSection>

            <CalcSection title="How Is the Required SIP Calculated?">
              <p>
                This calculator works backward from your goal, using the future value of a SIP formula solved for
                the monthly contribution:
              </p>
              <p className="font-mono-tech border border-[#111814]/12 px-4 py-3 text-[13px] tabular-nums text-[#111814] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]">
                Monthly SIP = FV × r / [((1 + r)^n − 1) × (1 + r)]
              </p>
              <p>
                Here <strong className={calcStrongClass}>FV</strong> is your goal amount,{" "}
                <strong className={calcStrongClass}>r</strong> is the
                monthly expected return (annual rate ÷ 12 ÷ 100), and <strong className={calcStrongClass}>n</strong> is
                the number of months. Time has an outsized effect: for a {fmt(exampleGoal)} goal at{" "}
                {equityReturn}% a year, stretching it from 10 to 15 years cuts the monthly SIP from{" "}
                {fmt(Math.round(sip10))} to {fmt(Math.round(sip15))}, about {cutPercent}% less, because more of the
                goal is reached through compounding instead of your own contributions.
              </p>
            </CalcSection>

            <CalcSection title="Monthly SIP needed, by time and return">
              <p>
                The table shows the monthly SIP needed to reach {fmt(exampleGoal)} at three different returns. The
                gap between rows is far bigger than the gap between columns: giving a goal more years does more
                than chasing a higher return.
              </p>
              <CalcTable
                caption={`Monthly SIP to reach ${fmt(exampleGoal)}`}
                columns={["Years to goal", ...tableRates.map((rate) => `At ${rate}% a year`)]}
                rows={sipRows}
              />
            </CalcSection>

            <CalcSection title="Match the expected return to the goal's timeline">
              <p>
                The return you enter should match where the money will actually be invested, and that depends on
                how soon you need it:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className={calcStrongClass}>Less than three years away:</strong> stability matters more than
                  growth, so the money usually sits in liquid or short-term debt funds or deposits. Use a lower,
                  deposit-like return.
                </li>
                <li>
                  <strong className={calcStrongClass}>Three to five years away:</strong> a mix of equity and debt, such as
                  a hybrid fund, is common. Use a return between the two.
                </li>
                <li>
                  <strong className={calcStrongClass}>More than five to seven years away:</strong> equity has time to
                  recover from falls, so a higher long-run return is reasonable. Plan to move the money to safer
                  options as the date gets close.
                </li>
              </ul>
              <p>
                Our lesson on{" "}
                <Link to="/learn/mutual-fund-types" className={calcLinkClass}>
                  types of mutual funds
                </Link>{" "}
                explains which fund categories suit which timelines.
              </p>
            </CalcSection>

            <CalcSection title="Inflate your goal before you plan">
              <p>
                A goal gets dearer while you save for it. Something that costs{" "}
                {fmt(exampleGoal)} now will cost about <strong className={calcStrongClass}>{fmt(inflatedGoal)}</strong> in{" "}
                {exampleYears} years at {inflation}% inflation. Planning for today's price, you'd invest about{" "}
                {fmt(Math.round(sipToday))} a month; planning for the real future price, you need about{" "}
                <strong className={calcStrongClass}>{fmt(Math.round(sipInflated))}</strong>. The calculator above does this when you enter today's price. The{" "}
                <Link to="/inflation-calculator" className={calcLinkClass}>
                  Inflation Calculator
                </Link>{" "}
                gives the future cost of any goal.
              </p>
              <p>
                If the monthly amount is more than you can manage now, the{" "}
                <Link to="/step-up-sip-calculator" className={calcLinkClass}>
                  Step-Up SIP Calculator
                </Link>{" "}
                shows how a smaller SIP that rises each year can reach the same goal, and the{" "}
                <Link to="/financial-goal-planner" className={calcLinkClass}>
                  Financial Goal Planner
                </Link>{" "}
                splits one monthly budget across several goals.
              </p>
            </CalcSection>

            <CalcSection title="How to Use This Calculator">
              <ol className="list-decimal space-y-2 pl-5">
                <li>Enter what your goal costs today, and how fast its price rises. If you know the final amount, choose Price on the date.</li>
                <li>Set the time until you need the money.</li>
                <li>Enter the expected annual rate of return from your investments.</li>
                <li>Add anything you have already saved for it.</li>
                <li>See the monthly SIP, and use What can you really pay? if it is too much.</li>
              </ol>
            </CalcSection>

            <CalcSection title="Benefits of Goal-Based SIP Planning">
              <CalcBenefitGrid
                items={[
                  { title: "Goal Clarity", text: "Define specific financial goals and create a disciplined investment plan to achieve them." },
                  { title: "Disciplined Investing", text: "SIPs encourage regular investing and cost averaging, reducing market timing risk." },
                  { title: "Power of Compounding", text: "Starting early and investing regularly allows your money to grow significantly over time." },
                  { title: "Flexible Planning", text: "Adjust your monthly SIP amount, duration, or expected returns to find a plan that fits your budget." },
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
