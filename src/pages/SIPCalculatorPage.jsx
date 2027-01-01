import { costAveraging } from "@/utils/exampleAmounts";
import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import { useSettings } from "../context/SettingsContext";

import { formatCurrency } from "../utils/currency";
import useExampleCurrency from "@/hooks/useExampleCurrency";
import useDefaultableField, { useAssumptionField, useFieldBounds } from "@/hooks/useDefaultableField";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import SliderField from "@/components/calculators/SliderField";
import PlanLevers from "@/components/plan/PlanLevers";
import { card, green, ink, muted } from "@/components/plan/styles";
import Milestones from "@/components/sip/Milestones";
import SipBudget from "@/components/sip/SipBudget";
import SnowballScene from "@/components/sip/SnowballScene";
import SipStage from "@/components/sip/SipStage";
import SipTable from "@/components/sip/SipTable";
import { growSip, milestones, sipInHistory } from "@/services/calculators/sip";
import CalcSection from "@/components/calculators/CalcSection";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";

// Where the "SIP vs Lump Sum" article lives. The lesson already exists; if it is
// ever replaced by a longer article, change this one path.
const SIP_VS_LUMP_SUM_PATH = "/learn/sip-vs-lump-sum";

// In-copy link styling, matching the underlined links used elsewhere in the content.
const linkClass =
  "font-semibold text-[#111814] underline decoration-[#111814]/25 underline-offset-4 dark:text-[#eef1ec] dark:decoration-[#eef1ec]/25";

// The worked examples in the body copy below, from the same engine as the
// calculator. lumpFV compounds a one-time amount at the same monthly rate, for
// the lump-sum comparison.
const sipFV = (monthly, rate, years) => Math.round(growSip({ monthly, rate, years }).value);
const lumpFV = (principal, annualReturn, years) =>
  Math.round(principal * Math.pow(1 + annualReturn / 12 / 100, years * 12));

const faqItems = (currency) => [
  { q: "What is a good SIP amount?", a: "A good SIP amount depends on income, financial goals, and investment horizon." },
  { q: "Is SIP better than FD?", a: "SIPs offer market-linked growth potential, while fixed deposits provide stable fixed returns." },
  { q: "Is SIP better than lump sum investment?", a: "It depends on your situation. If you invest from monthly income, a SIP is the practical way to do it — there is no lump sum to compare against. If you already have a large amount available, investing it sooner has historically tended to beat spreading it out over most long periods, because markets rise more often than they fall and money invested earlier compounds for longer. A SIP (or staggering the amount over a few months) mainly reduces the risk of investing everything just before a fall. A calculator that assumes a steady return, like this one, will always favour the lump sum because the money starts earning sooner — that is a property of the assumption, not a prediction." },
  { q: "Can SIP create long-term wealth?", a: "Long-term SIP investing combined with compounding can significantly grow wealth over time." },
  { q: "What happens if I miss a SIP installment?", a: "Most mutual funds simply skip that month without penalty — your SIP continues from the next scheduled date. Repeated missed installments over several months can sometimes trigger an auto-cancellation, so check your specific fund's policy." },
  { q: "Should I stop my SIP when markets fall?", a: `Generally no — a falling market means your fixed SIP amount buys more units at a lower price, which is the entire point of ${costAveraging(currency)}. Stopping during a downturn is one of the most common ways investors damage their own long-term returns.` },
];

// Changes that would leave the visitor with more, each worked out in full.
function findLevers({ inputs, plan, fmt, bounds, setMonthly, setYears, setRate, setStep }) {
  if (!(inputs.monthly > 0)) return [];
  const levers = [];
  const add = (label, change, note, apply) => {
    const next = growSip({ ...inputs, ...change });
    const more = next.value - plan.value;
    if (more >= 1) levers.push({ label, result: `${fmt(more)} more, ${fmt(next.value)} in all`, note: typeof note === "function" ? note(next) : note, apply });
  };
  if (inputs.step < 10) add("Raise it 10% every year", { step: 10 }, (next) => `The last year's SIP would be ${fmt(next.rows.at(-1).paid)} a month.`, () => setStep(10));
  if (inputs.years + 5 <= bounds.years.max) add("Stay in 5 years longer", { years: inputs.years + 5 }, (next) => `You'd put in ${fmt(next.invested - plan.invested)} more yourself.`, () => setYears(inputs.years + 5));
  const extra = Math.max(1, Math.round((inputs.monthly * 0.2) / bounds.monthly.step)) * bounds.monthly.step;
  if (inputs.monthly + extra <= bounds.monthly.max) add(`Put in ${fmt(extra)} more a month`, { monthly: inputs.monthly + extra }, `${fmt(inputs.monthly + extra)} a month from the start.`, () => setMonthly(inputs.monthly + extra));
  if (inputs.rate + 1 <= bounds.rate.max) add("Pay 1% less in fund fees", { rate: inputs.rate + 1 }, "If the fund earns the same before fees. Compare the expense ratio before you pick one.", () => setRate(inputs.rate + 1));
  return levers;
}

export default function SIPCalculatorPage() {
  const { settings } = useSettings();

  const currency = settings.currency;
  const fmt = (v) => formatCurrency(v, currency);
  const { inr } = useExampleCurrency();
  const FAQ_ITEMS = faqItems(currency);
  const [monthlyInvestment, setMonthlyInvestment] = useDefaultableField("sip", "monthly");
  const [annualReturn, setAnnualReturn] = useAssumptionField("equityReturn");
  const [years, setYears] = useDefaultableField("sip", "years");
  const monthlyBounds = useFieldBounds("sip", "monthly");
  const annualReturnBounds = useFieldBounds("sip", "annualReturn");
  const yearsBounds = useFieldBounds("sip", "years");
  const [step, setStep] = useState(0);
  const [inflation, setInflation] = useAssumptionField("inflation");

  const inputs = { monthly: monthlyInvestment, rate: annualReturn, years, step };
  const plan = growSip(inputs);
  const history = sipInHistory(inputs);
  const marks = milestones(plan.rows);
  const levers = findLevers({
    inputs,
    plan,
    fmt,
    bounds: { monthly: monthlyBounds, years: yearsBounds, rate: annualReturnBounds },
    setMonthly: setMonthlyInvestment,
    setYears,
    setRate: setAnnualReturn,
    setStep,
  });

  // Fixed worked examples for the body copy below — independent of the live
  // inputs above so the prose stays stable while someone plays with the
  // calculator, but still currency-aware via fmt().
  const exampleMonthly = inr(5000);
  const example1FV = sipFV(exampleMonthly, 12, 15);
  const example1Invested = exampleMonthly * 15 * 12;
  const example1Returns = example1FV - example1Invested;
  const example1First5yrInvested = exampleMonthly * 5 * 12;
  const exampleLumpPrincipal = inr(600000);
  const lumpExample = lumpFV(exampleLumpPrincipal, 12, 5);
  const exampleSipMonthly = inr(10000);
  const sipExample = sipFV(exampleSipMonthly, 12, 5);

  return (
    <>
      <Seo
        title="SIP Calculator: What Your Monthly SIP Grows To"
        description="SIP calculator with real compound math — see what your monthly SIP grows to, expected returns, and final corpus instantly. Free, no signup."
        path="/sip-calculator"
        keywords="SIP calculator, mutual fund calculator, investment calculator, SIP return calculator"
        jsonLd={[
        calculatorSchema({
          name: "SIP Calculator",
          description: "Calculate what your SIP investment could grow to with real compound math. Free, no signup — see monthly amount, expected return, and final corpus instantly.",
          path: "/sip-calculator",
        }),
        faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        howToSchema({
          name: "How to Use the SIP Calculator",
          description: "Calculate what your monthly SIP investment grows to using real compound math.",
          steps: [
            { name: "Enter your SIP amount", text: "Enter how much you plan to invest every month in the Monthly SIP field." },
            { name: "Enter the expected rate of return", text: "Enter your expected annual rate of return as a percentage in the Expected return a year field." },
            { name: "Enter the investment duration", text: "Enter how many years you'll invest for in the Time field." },
            { name: "View your result instantly", text: "The calculator instantly shows the future value of your investment, your total investment and estimated returns." },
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
                SIP <span className={green}>Calculator</span>
              </h1>
              <p className="mt-4 max-w-[58ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                See what a monthly SIP grows into, then see how the same SIP would have ended in real markets, good and bad.
              </p>
            </div>
            <SnowballScene monthly={exampleMonthly} fmt={fmt} />
          </div>

          <SipBudget monthly={monthlyInvestment} onUse={setMonthlyInvestment} fmt={fmt} />

          <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
            <div className={`p-6 sm:p-7 ${card}`}>
              <div className="space-y-7">
                <SliderField label="Monthly SIP" value={monthlyInvestment} onChange={setMonthlyInvestment} {...monthlyBounds} format={fmt} />
                <SliderField label="Expected return a year" value={annualReturn} onChange={setAnnualReturn} {...annualReturnBounds} suffix="%" hint="Sample value. Enter your own." />
                <SliderField label="Time" value={years} onChange={setYears} {...yearsBounds} suffix={years === 1 ? " yr" : " yrs"} />
              </div>
              <div className="mt-7 space-y-7 border-t border-[#111814]/10 pt-6 dark:border-[#eef1ec]/10">
                <SliderField label="Raise the SIP every year by" value={step} onChange={setStep} min={0} max={25} step={1} suffix="%" hint="As your pay goes up, for example." />
                <SliderField label="Prices rise each year by" value={inflation} onChange={setInflation} min={0} max={15} step={0.5} suffix="%" hint="Only used to show what the money would buy today." />
              </div>
            </div>
            <div className="lg:sticky lg:top-24">
              <SipStage plan={plan} history={history} years={years} rate={annualReturn} today={plan.value / (1 + inflation / 100) ** years} inflation={inflation} fmt={fmt} />
              {plan.value > 0 && (
                <div className="mt-4">
                  <PostResultPrompt label="Future value of your investment" value={fmt(plan.value)} route="/sip-calculator" />
                </div>
              )}
            </div>
          </div>

          {monthlyInvestment > 0 && (
            <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
              <PlanLevers title="What would leave you with more" intro="One change at a time, worked out on your SIP." levers={levers} />
              {marks && <Milestones marks={marks} fmt={fmt} />}
              <div className="lg:col-span-2">
                <SipTable rows={plan.rows} fmt={fmt} />
              </div>
            </div>
          )}
          <p className={`mt-6 max-w-[80ch] text-[12.5px] leading-5 ${muted}`}>
            Please note that these calculators are for illustrations only and do not represent actual returns. The stock
            market does not have a fixed rate of return and it is not possible to predict the rate of return.
          </p>

          {/* SEO Content */}
          <div className="mt-16">
            <CalcSection title="What is a SIP and how does it work?">
              <p>
                A SIP, or Systematic Investment Plan, is a way of investing a fixed amount in a mutual fund at regular
                intervals — usually every month — instead of putting in one large sum. Each installment is debited
                automatically and buys units of the fund at that day's price (its NAV).
              </p>
              <p>
                Because the amount is fixed, your money buys more units when the price is low and fewer when it is
                high, which averages out your purchase price over time. This is called {costAveraging(currency)}. It also
                turns investing into a habit: you don't have to decide when to invest, because the schedule does.
              </p>
              <p>
                For example, investing {fmt(exampleMonthly)} a month for 15 years means putting in {fmt(example1Invested)} in total. At an assumed
                12% a year, this calculator estimates it grows to about {fmt(example1FV)} — roughly {fmt(example1Returns)} of that from
                returns. The 12% is an assumption you can change, not a promise: real fund returns vary from year to
                year and can be negative.
              </p>
              <p>
                Working backward from a target amount instead? The{" "}
                <Link to="/goal-sip" className={linkClass}>
                  Goal SIP Calculator
                </Link>{" "}
                finds the monthly SIP you would need to reach it.
              </p>
            </CalcSection>

            <CalcSection title="How is SIP return calculated?">
              <p>
                Each monthly installment compounds for a different length of time — the first for the whole period,
                the last for a single month — so a SIP's maturity value uses the future value of equal payments made
                at the start of each month:
              </p>
              <p className="font-mono-tech border border-[#111814]/12 px-4 py-3 text-[13px] tabular-nums text-[#111814] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]">
                FV = P × [((1 + r)^n − 1) / r] × (1 + r)
              </p>
              <p>
                Here <strong className="text-[#111814] dark:text-[#eef1ec]">P</strong> is your monthly investment,{" "}
                <strong className="text-[#111814] dark:text-[#eef1ec]">r</strong> is the monthly rate of return (the
                annual rate divided by 12, then by 100), and{" "}
                <strong className="text-[#111814] dark:text-[#eef1ec]">n</strong> is the number of months invested
                (years × 12).
              </p>
              <p>
                For the defaults above, P = {fmt(exampleMonthly)}. A 12% annual return gives r = 12 ÷ 12 ÷ 100 = 0.01, and 15 years
                gives n = 180. Then (1.01)^180 = 5.9958, so [(1.01)^180 − 1] / 0.01 = 499.58. Multiplying by {fmt(exampleMonthly)}{" "}
                gives about {fmt(Math.round(exampleMonthly * 499.58))}, and the final × 1.01 gives {fmt(example1FV)} — the same figure the calculator above
                produces for those inputs.
              </p>
              <p>
                Because early installments compound the longest, they carry disproportionate weight. In this example
                the first 5 years of installments are only a third of the money you put in ({fmt(example1First5yrInvested)} of {fmt(example1Invested)}),
                yet they account for about 54% of the final corpus. That is why staying invested for a long horizon
                matters more than the exact monthly amount.
              </p>
              <p>
                Already invested? The{" "}
                <Link to="/cagr-calculator" className={linkClass}>
                  CAGR Calculator
                </Link>{" "}
                can check your actual returns after the fact. It compares one starting value with one ending value, so
                for a SIP with monthly installments treat it as a rough guide — the exact measure is XIRR, which
                weights each installment by its date.
              </p>
            </CalcSection>


            <CalcSection title="SIP vs Lump Sum — which is better?">
              <p>
                They answer different situations. A SIP is how most people invest, out of monthly income. A lump sum
                applies when you already have a large amount available, such as a bonus or maturity proceeds.
              </p>
              <p>
                If the money is there today, a calculation with a steady return always favours investing it all at
                once, because every unit starts earning sooner. {fmt(exampleLumpPrincipal)} invested as a lump sum for 5 years at 12%
                grows to about {fmt(lumpExample)}; the same {fmt(exampleLumpPrincipal)} invested as {fmt(exampleSipMonthly)} a month over those 5 years (with the
                not-yet-invested part earning nothing) grows to about {fmt(sipExample)}. But that gap comes from assuming a
                smooth 12%. Real markets fall as well as rise, and a SIP's real benefit — spreading your entry points so
                you don't invest everything just before a downturn — is exactly what a fixed-return calculator can't
                show.
              </p>
              <p>
                For how to choose, including the middle path of investing part now and staggering the rest, read the
                full{" "}
                <Link to={SIP_VS_LUMP_SUM_PATH} className={linkClass}>
                  SIP vs Lump Sum
                </Link>{" "}
                lesson.
              </p>
            </CalcSection>

            <CalcSection title="Benefits Of SIP Investments">
              <CalcBenefitGrid
                items={[
                  { title: "Cost Averaging", text: "SIP investments reduce market timing risks by investing consistently over time." },
                  { title: "Long-Term Wealth Growth", text: "Compounding can significantly increase investment value over long investment periods." },
                  { title: "Flexible Investing", text: "Investors can start SIPs with small monthly amounts based on financial goals." },
                  { title: "Disciplined Saving", text: "SIPs encourage consistent long-term investing habits." },
                ]}
              />
            </CalcSection>

            <Link
              to="/blog/how-much-to-invest-to-become-a-millionaire"
              className="group mt-6 flex items-center justify-between gap-4 rounded-3xl bg-[#0f1f19] px-6 py-5 text-[#eef1ec] transition hover:bg-[#13291f] sm:px-9"
            >
              <span>
                <span className="text-[11.5px] font-semibold uppercase tracking-wide text-[#f2c14e]">From the blog</span>
                <span className="font-display mt-1 block text-[18px] font-extrabold tracking-[-0.01em] sm:text-[20px]">
                  How much to invest to become a millionaire
                </span>
              </span>
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#eef1ec]/10 text-[18px] transition group-hover:translate-x-1 group-hover:bg-[#f2c14e] group-hover:text-[#0f1f19]">
                →
              </span>
            </Link>

            <RelatedLinks />

            <VerdictFAQ items={FAQ_ITEMS} className="border-t border-[#111814]/10 pt-10 dark:border-[#eef1ec]/10" />
          </div>
        </div>
      </div>
    </>
  );
}
