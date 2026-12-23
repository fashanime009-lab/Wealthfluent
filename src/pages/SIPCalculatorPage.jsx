import { costAveraging } from "@/utils/exampleAmounts";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import { useFinance } from "../context/FinanceContext";
import { useSettings } from "../context/SettingsContext";

import { formatCurrency } from "../utils/currency";
import useExampleCurrency from "@/hooks/useExampleCurrency";
import useDefaultableField, { useAssumptionField, useFieldBounds } from "@/hooks/useDefaultableField";
import SliderField from "@/components/calculators/SliderField";
import Animated3D from "@/components/ui/Animated3D";
import CalcResultPanel from "@/components/calculators/CalcResultPanel";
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

// Shared by the worked examples in the body copy below, so the figures
// render in whichever currency formatCurrency() is given. sipFV mirrors the
// future-value-of-an-annuity-due formula used by the live calculator above;
// lumpFV compounds a one-time amount at the same monthly rate, for the
// lump-sum comparison.
const sipFV = (monthly, annualReturn, years) => {
  const r = annualReturn / 12 / 100;
  const n = years * 12;
  return r === 0 ? monthly * n : Math.round(monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r));
};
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

export default function SIPCalculatorPage() {
  const { setSipData } = useFinance();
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
  const [showInvestModal, setShowInvestModal] = useState(false);

  // Calculations
  const monthlyRate = annualReturn / 12 / 100;
  const months = years * 12;
  const investedAmount = monthlyInvestment * months;
  const futureValue =
    annualReturn === 0
      ? investedAmount
      : Math.round(
          monthlyInvestment *
            ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) *
            (1 + monthlyRate)
        );
  const estimatedReturns = futureValue - investedAmount;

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

  // Update context
  useEffect(() => {
    setSipData({
      monthlyInvestment,
      annualReturn,
      years,
      futureValue,
    });
  }, [monthlyInvestment, annualReturn, years, futureValue, setSipData]);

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
            { name: "Enter your SIP amount", text: "Enter how much you plan to invest every month in the SIP Amount field." },
            { name: "Enter the expected rate of return", text: "Enter your expected annual rate of return as a percentage in the Expected Rate of Return field." },
            { name: "Enter the investment duration", text: "Enter how many years you'll invest for in the Investment Duration field." },
            { name: "View your result instantly", text: "The calculator instantly shows the future value of your investment, your total investment and estimated returns." },
          ],
        }),
      ]}
      />

      <div className="relative bg-[#eef1ec] dark:bg-[#0b1210]">
        {/* Warm glow behind the hero, fading into the page colour */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
        />
        <div className="relative mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:px-12 lg:py-14">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_400px]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]">
                  Investing · works worldwide
                </span>
              </div>
              <h1 className="font-display mt-4 text-[40px] font-extrabold leading-none tracking-[-0.03em] text-[#111814] dark:text-[#eef1ec] sm:text-[58px]">
                SIP Calculator
              </h1>
              <p className="mt-4 max-w-[48ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                See what a monthly SIP grows into. Move the sliders and the answer updates instantly, with the
                maths explained below.
              </p>
            </div>
            <div className="relative hidden lg:block">
              {/* Plays the page's own default example: ₹5,000 a month at 12%
                  for 15 years, one coin per ₹1 lakh. */}
              <Animated3D
                name="sip-calculator"
                label="3D coin stacks for ₹5,000 a month at 12%, one coin per ₹1 lakh: green coins are money put in, gold coins are growth. By 15 years growth is 64% of about ₹25.2 lakh."
                className="-my-10"
              />
              {/* Live, from the sliders below */}
              <div className="absolute left-0 top-1/2 -translate-x-1/3 -translate-y-1/2 rounded-xl bg-[#ffffff]/95 px-4 py-3 shadow-[0_14px_30px_-12px_rgba(60,50,20,0.3)] dark:bg-[#13201b]/95 dark:shadow-none dark:ring-1 dark:ring-[#eef1ec]/10">
                <p className="text-[12px] font-medium text-[#111814]/60 dark:text-[#eef1ec]/60">Your money grows</p>
                <p className="font-mono-tech text-[22px] font-semibold tabular-nums text-[#047857] dark:text-[#34d399]">
                  {investedAmount > 0 ? (futureValue / investedAmount).toFixed(1) : "1.0"}×
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-6 lg:grid-cols-[1fr_1.05fr]">
            <div className="space-y-7 rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-6 shadow-[0_20px_40px_-28px_rgba(40,40,20,0.25)] dark:border-[#eef1ec]/10 dark:bg-[#0f1714] sm:p-7">
              <SliderField label="Monthly SIP" value={monthlyInvestment} onChange={setMonthlyInvestment} {...monthlyBounds} format={fmt} />
              <SliderField label="Expected return a year" value={annualReturn} onChange={setAnnualReturn} {...annualReturnBounds} suffix="%" hint="Sample value. Enter your own." />
              <SliderField label="Time" value={years} onChange={setYears} {...yearsBounds} suffix=" yrs" />
            </div>

            <div className="space-y-5">
              <CalcResultPanel
                size="lg"
                label={`In ${years} ${years === 1 ? "year" : "years"}, your SIP grows to`}
                value={fmt(futureValue)}
              >
                {/* Green = money put in, gold = growth (same colours as the 3D coins) */}
                <div className="mt-5 flex h-[11px] overflow-hidden rounded-full bg-[#d6a52a]">
                  <div
                    className="h-full bg-[#6fcf9f]"
                    style={{ width: `${futureValue > 0 ? Math.min(100, (investedAmount / futureValue) * 100) : 100}%` }}
                  />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[#ffffff]/[0.03] px-3.5 py-2.5">
                    <p className="flex items-center gap-1.5 text-[12px] text-[#eef1ec]/65">
                      <span className="h-2 w-2 rounded-full bg-[#6fcf9f]" />
                      You invest
                    </p>
                    <p className="font-mono-tech mt-1 text-[16px] font-semibold tabular-nums text-[#eef1ec]">{fmt(investedAmount)}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#ffffff]/[0.03] px-3.5 py-2.5">
                    <p className="flex items-center gap-1.5 text-[12px] text-[#eef1ec]/65">
                      <span className="h-2 w-2 rounded-full bg-[#d6a52a]" />
                      Growth
                    </p>
                    <p className={`font-mono-tech mt-1 text-[16px] font-semibold tabular-nums ${estimatedReturns >= 0 ? "text-[#f2c14e]" : "text-red-400"}`}>
                      {estimatedReturns >= 0 ? "+" : "-"}
                      {fmt(Math.abs(estimatedReturns))}
                    </p>
                  </div>
                </div>
                {futureValue > 0 && estimatedReturns > 0 && (
                  <p className="mt-4 text-[12.5px] text-[#eef1ec]/65">
                    Growth is <span className="font-semibold text-[#f2c14e]">{Math.round((estimatedReturns / futureValue) * 100)}%</span> of
                    the final amount.
                    {estimatedReturns / futureValue >= 0.5 ? " That's compounding doing most of the work." : ""}
                  </p>
                )}
              </CalcResultPanel>

              <button
                type="button"
                onClick={() => setShowInvestModal(true)}
                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#047857] text-[14px] font-semibold text-white transition hover:bg-[#065f46]"
              >
                Start Investing Smarter
              </button>

              <p className="text-[12px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/50">
                <span className="font-medium text-[#111814]/60 dark:text-[#eef1ec]/60">Disclaimer:</span>{" "}
                Please note that these calculators are for illustrations only and do not represent actual returns.
                Stock Market does not have a fixed rate of return and it is not possible to predict the rate of return.
              </p>
            </div>
          </div>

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

          {/* Investment Modal */}
          {showInvestModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111814]/60 p-4 backdrop-blur-sm dark:bg-black/70">
              <div className="relative w-full max-w-2xl border border-[#111814]/12 bg-[#ffffff] p-8 dark:border-[#eef1ec]/12 dark:bg-[#0e1512]">
                {/* Close Button */}
                <button
                  onClick={() => setShowInvestModal(false)}
                  className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center border border-[#111814]/15 text-[18px] leading-none text-[#111814]/60 transition hover:border-[#111814]/30 hover:text-[#111814] dark:border-[#eef1ec]/15 dark:text-[#eef1ec]/60 dark:hover:border-[#eef1ec]/30 dark:hover:text-[#eef1ec]"
                >
                  ×
                </button>

                <div>
                  <p className="text-[13px] font-semibold text-[#047857] dark:text-[#34d399]">
                    Smart Wealth Plan
                  </p>
                  <h2 className="font-display mt-2 text-[26px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">
                    Your SIP Could Grow To
                  </h2>
                  <h3 className="font-mono-tech mt-2 text-[42px] font-medium leading-none tabular-nums text-[#047857] dark:text-[#34d399]">
                    {fmt(futureValue)}
                  </h3>

                  <div className="mt-8 grid grid-cols-3 gap-4">
                    <div className="border border-[#111814]/12 p-4 text-center dark:border-[#eef1ec]/12">
                      <p className="text-[13px] text-[#111814]/60 dark:text-[#eef1ec]/55">Monthly SIP</p>
                      <p className="font-mono-tech mt-1 text-[18px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">
                        {fmt(monthlyInvestment)}
                      </p>
                    </div>
                    <div className="border border-[#111814]/12 p-4 text-center dark:border-[#eef1ec]/12">
                      <p className="text-[13px] text-[#111814]/60 dark:text-[#eef1ec]/55">Expected Return</p>
                      <p className="font-mono-tech mt-1 text-[18px] font-semibold tabular-nums text-[#047857] dark:text-[#34d399]">
                        {annualReturn}%
                      </p>
                    </div>
                    <div className="border border-[#111814]/12 p-4 text-center dark:border-[#eef1ec]/12">
                      <p className="text-[13px] text-[#111814]/60 dark:text-[#eef1ec]/55">Investment Time</p>
                      <p className="font-mono-tech mt-1 text-[18px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">
                        {years} Years
                      </p>
                    </div>
                  </div>

                  {/* Tip */}
                  <div className="mt-6 border border-[#111814]/12 p-5 dark:border-[#eef1ec]/12">
                    <h4 className="text-[13.5px] font-bold text-[#111814] dark:text-[#eef1ec]">
                      Tip
                    </h4>
                    <p className="mt-1 text-[13.5px] leading-6 text-[#111814]/65 dark:text-[#eef1ec]/65">
                      If you increase your monthly investment by just 2,000 units every year,
                      your long-term wealth potential could increase dramatically
                      through compound growth.
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                    <button
                      onClick={() => {
                        setShowInvestModal(false);
                        setTimeout(() => {
                          window.scrollTo({
                            top: document.body.scrollHeight,
                            behavior: "smooth",
                          });
                        }, 200);
                      }}
                      className="flex-1 border border-[#111814]/20 py-3.5 text-[15px] font-semibold text-[#111814] transition hover:border-[#047857] hover:text-[#047857] dark:border-[#eef1ec]/20 dark:text-[#eef1ec] dark:hover:border-[#34d399] dark:hover:text-[#34d399]"
                    >
                      Continue Exploring
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
