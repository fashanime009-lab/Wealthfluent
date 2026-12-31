import { useSettings } from "../context/SettingsContext";
import { formatCurrency } from "../utils/currency";
import useExampleCurrency from "@/hooks/useExampleCurrency";
import { useState } from "react";
import useDefaultableField, { useAssumptionField, useDefaultableValue, useFieldBounds } from "@/hooks/useDefaultableField";
import { currencies } from "@/data/currencies";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import CalcSection from "@/components/calculators/CalcSection";
import CalcTable from "@/components/calculators/CalcTable";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import SliderField from "@/components/calculators/SliderField";
import PlanLevers from "@/components/plan/PlanLevers";
import { card, green, ink, muted } from "@/components/plan/styles";
import SipBudget from "@/components/sip/SipBudget";
import SipTable from "@/components/sip/SipTable";
import MissedRaises from "@/components/step-up/MissedRaises";
import PayCheck from "@/components/step-up/PayCheck";
import PlantScene from "@/components/step-up/PlantScene";
import RaiseInput from "@/components/step-up/RaiseInput";
import StepStage from "@/components/step-up/StepStage";
import { sipInHistory } from "@/services/calculators/sip";
import { growStepUp, raiseWorth } from "@/services/calculators/stepUp";
import { myBudget } from "@/services/tools/budgetLink";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";

const linkClass =
  "font-semibold text-[#111814] underline decoration-[#111814]/25 underline-offset-4 dark:text-[#eef1ec] dark:decoration-[#eef1ec]/25";

// The worked example in the body copy and FAQ, from the same engine as the
// calculator: 12% a year for 15 years.
const EXAMPLE = { rate: 12, years: 15 };
const exampleOf = (monthly, percent) => growStepUp({ ...EXAMPLE, monthly, raise: { by: "percent", value: percent } });

function buildFaqItems(fmt, inr) {
  const exampleMonthly = inr(5000);
  const example = exampleOf(exampleMonthly, 10);
  const worth = raiseWorth({ ...EXAMPLE, monthly: exampleMonthly, raise: { by: "percent", value: 10 } });

  return [
    { q: "What is a step-up SIP?", a: "A step-up (or top-up) SIP increases your monthly investment by a fixed percentage every year, instead of keeping it flat for the whole duration — usually timed to a yearly salary increment." },
    { q: "How much difference does stepping up actually make?", a: `At 12% a year for 15 years, ${fmt(exampleMonthly)} a month kept flat puts in ${fmt(exampleMonthly * 180)} and grows to about ${fmt(example.flat.value)}. Raising it 10% every year puts in about ${fmt(example.invested)} and grows to about ${fmt(example.value)}, around ${Math.round((example.value / example.flat.value - 1) * 100)}% more. Most of that comes from putting in more money, so it only works if your pay can cover the raises.` },
    { q: "What step-up percentage should I use?", a: "A common starting point is matching your expected annual salary increment — often 8-12% in many careers — so the step-up tracks your actual rising capacity to invest rather than becoming a stretch." },
    { q: "What happens if I miss a raise one year?", a: `Every later payment is smaller too, because the next raise starts from a lower amount. In the example above, missing the first raise costs about ${fmt(worth[0].worth)} by the end, while missing the last one costs only about ${fmt(worth.at(-1).worth)}. You can miss any year on this page to see what it does to your own plan.` },
    { q: "Should I raise my SIP by a percentage or a fixed amount?", a: "A percentage grows with the SIP, so each raise is bigger than the last, which suits pay that rises by a percentage. A fixed amount is easier to plan for, but over a long time it adds less than a percentage that starts out the same size. This calculator does both." },
    { q: "How is this different from a flat SIP calculator?", a: "A flat SIP keeps the monthly amount constant for the entire period. This one recalculates the monthly amount at the start of every year — year 1 at your starting amount, year 2 at that amount plus your step-up percentage, and so on — then compounds each year's installments for whatever time remains." },
  ];
}

// Changes that would leave the visitor with more, each worked out in full.
function findLevers({ inputs, plan, fmt, bounds, set }) {
  const { monthly, raise, rate, years } = inputs;
  if (!(monthly > 0)) return [];
  const levers = [];
  const add = (label, change, note, apply) => {
    const next = growStepUp({ ...inputs, ...change });
    const more = next.value - plan.value;
    if (more >= 1) levers.push({ label, result: `${fmt(more)} more, ${fmt(next.value)} in all`, note: note(next), apply });
  };
  const byPercent = raise.by === "percent";
  const { step } = bounds.monthly;
  const bigger = { ...raise, value: raise.value + (byPercent ? 5 : step) };
  if (!byPercent || bigger.value <= bounds.percent.max) add(byPercent ? `Raise it ${bigger.value}% a year` : `Raise it ${fmt(bigger.value)} a year`, { raise: bigger }, (next) => `The last year's SIP would be ${fmt(next.amounts.at(-1))} a month.`, () => set.raise(bigger));
  const extra = Math.max(1, Math.round((monthly * 0.2) / step)) * step;
  if (monthly + extra <= bounds.monthly.max) add(`Start with ${fmt(extra)} more a month`, { monthly: monthly + extra }, () => `${fmt(monthly + extra)} a month in the first year.`, () => set.monthly(monthly + extra));
  if (years + 5 <= bounds.years.max) add("Keep going 5 years longer", { years: years + 5 }, (next) => `You'd put in ${fmt(next.invested - plan.invested)} more yourself.`, () => set.years(years + 5));
  if (rate + 1 <= bounds.rate.max) add("Pay 1% less in fund fees", { rate: rate + 1 }, () => "If the fund earns the same before fees. Compare the expense ratio before you pick one.", () => set.rate(rate + 1));
  return levers;
}

export default function StepUpSIPCalculatorPage() {
  const { settings } = useSettings();
  const { currency } = settings;
  const [monthly, setMonthly] = useDefaultableField("stepUpSip", "monthly");
  const [percent, setPercent] = useDefaultableField("stepUpSip", "stepUpPercent");
  // Set while the raise is a fixed amount instead of a percentage.
  const [amount, setAmount] = useDefaultableValue(() => null);
  const [rate, setRate] = useAssumptionField("equityReturn");
  const [years, setYears] = useDefaultableField("stepUpSip", "years");
  const [prices, setPrices] = useAssumptionField("inflation");
  const [missed, setMissed] = useState([]);
  // Pay comes from the visitor's budget if they have one. Until it's known,
  // the SIP is taken to be a tenth of it, and the page says so.
  const [budgetPay] = useState(() => myBudget()?.income ?? null);
  const [typedPay, setPay] = useDefaultableValue(() => null);
  const [rise, setRise] = useDefaultableValue((code) => (code === "INR" ? 8 : 4));
  const monthlyBounds = useFieldBounds("stepUpSip", "monthly");
  const percentBounds = useFieldBounds("stepUpSip", "stepUpPercent");
  const rateBounds = useFieldBounds("stepUpSip", "annualReturn");
  const yearsBounds = useFieldBounds("stepUpSip", "years");

  const fmt = (v) => formatCurrency(v, currency);
  const { inr } = useExampleCurrency();
  const FAQ_ITEMS = buildFaqItems(fmt, inr);

  const raise = amount === null ? { by: "percent", value: percent } : { by: "amount", value: amount };
  const setRaise = (next) => {
    if (next.by === "amount") return setAmount(next.value);
    setAmount(null);
    return setPercent(next.value);
  };
  const skipped = new Set(missed.filter((y) => y <= years));
  const inputs = { monthly, raise, rate, years, skipped };
  const plan = growStepUp(inputs);
  const full = skipped.size ? growStepUp({ ...inputs, skipped: undefined }) : plan;
  const history = sipInHistory({ years, amounts: plan.amounts });
  const worth = raise.value > 0 ? raiseWorth(inputs) : [];
  const pay = typedPay ?? budgetPay ?? monthly * 10;
  const levers = findLevers({ inputs, plan, fmt, bounds: { monthly: monthlyBounds, percent: percentBounds, rate: rateBounds, years: yearsBounds }, set: { monthly: setMonthly, raise: setRaise, rate: setRate, years: setYears } });

  const bodyExampleMonthly = inr(5000);
  const bodyExample = exampleOf(bodyExampleMonthly, 10);
  const raiseRows = [0, 5, 10, 15, 20].map((p) => {
    const e = exampleOf(bodyExampleMonthly, p);
    return [p === 0 ? "No raise" : `${p}% a year`, fmt(e.amounts.at(-1)), fmt(e.invested), fmt(e.value)];
  });

  return (
    <>
      <Seo
        title="Step-Up SIP Calculator – SIP With a Yearly Increase"
        description="Calculate what a SIP grows to when you increase the monthly amount every year. Free, no signup — compare against a flat SIP instantly."
        path="/step-up-sip-calculator"
        keywords="step up sip calculator, sip step up calculator, top up sip calculator, annual step up sip"
        jsonLd={[
        calculatorSchema({
          name: "Step-Up SIP Calculator",
          description: "Calculate what a SIP grows to when you increase the monthly amount every year.",
          path: "/step-up-sip-calculator",
        }),
        faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        howToSchema({
          name: "How to Use the Step-Up SIP Calculator",
          description: "Calculate what a SIP grows to when you increase the monthly amount every year, compared against a flat SIP.",
          steps: [
            { name: "Enter your starting monthly SIP", text: "Enter the amount you'll start investing monthly in the First year's monthly SIP field." },
            { name: "Enter the yearly raise", text: "Choose a percentage or a fixed amount, and enter it in the Raise it every year by field." },
            { name: "Enter the expected rate of return", text: "Enter your expected annual rate of return as a percentage in the Expected return a year field." },
            { name: "Enter the investment duration", text: "Enter how many years you'll invest for in the Time field." },
            { name: "View your result instantly", text: "The calculator instantly shows the future value of your investment, total invested and estimated returns." },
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
                Step-Up SIP <span className={green}>Calculator</span>
              </h1>
              <p className="mt-4 max-w-[60ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                See what a SIP grows to when you raise it every year, how much of that comes from the raises, and whether your pay can keep up with them.
              </p>
            </div>
            <PlantScene monthly={bodyExampleMonthly} fmt={fmt} />
          </div>

          <SipBudget monthly={monthly} onUse={setMonthly} fmt={fmt} />

          <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
            <div className={`p-6 sm:p-7 ${card}`}>
              <div className="space-y-7">
                <SliderField label="First year's monthly SIP" value={monthly} onChange={setMonthly} {...monthlyBounds} format={fmt} />
                <RaiseInput raise={raise} onChange={setRaise} monthly={monthly} percentBounds={percentBounds} step={monthlyBounds.step} fmt={fmt} />
                <SliderField label="Expected return a year" value={rate} onChange={setRate} {...rateBounds} suffix="%" hint="Sample value. Enter your own." />
                <SliderField label="Time" value={years} onChange={setYears} {...yearsBounds} suffix={years === 1 ? " yr" : " yrs"} />
              </div>
              <div className="mt-7 border-t border-[#111814]/10 pt-6 dark:border-[#eef1ec]/10">
                <SliderField label="Prices rise each year by" value={prices} onChange={setPrices} min={0} max={15} step={0.5} suffix="%" hint="Only used to show what the money would buy today." />
              </div>
            </div>
            <div className="lg:sticky lg:top-24">
              <StepStage plan={plan} history={history} years={years} rate={rate} today={plan.value / (1 + prices / 100) ** years} inflation={prices} skipped={skipped} fmt={fmt} />
              {plan.value > 0 && (
                <div className="mt-4">
                  <PostResultPrompt label="Future value of your investment" value={fmt(plan.value)} route="/step-up-sip-calculator" />
                </div>
              )}
            </div>
          </div>

          {monthly > 0 && (
            <div className="mt-6 space-y-5 lg:space-y-6">
              <PayCheck
                amounts={plan.amounts}
                pay={pay}
                setPay={setPay}
                rise={rise}
                setRise={setRise}
                source={typedPay !== null ? null : budgetPay ? "From your budget." : "Example, 10 times your first SIP. Enter your own."}
                onMatch={rise > 0 && !(raise.by === "percent" && raise.value === rise) ? () => setRaise({ by: "percent", value: rise }) : null}
                symbol={currencies.find((c) => c.code === currency)?.symbol}
                fmt={fmt}
              />
              {worth.length > 0 && (
                <MissedRaises
                  worth={worth}
                  skipped={skipped}
                  onToggle={(year) => setMissed((list) => (list.includes(year) ? list.filter((y) => y !== year) : [...list, year]))}
                  onClear={() => setMissed([])}
                  lost={full.value - plan.value}
                  fmt={fmt}
                />
              )}
              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
                <PlanLevers title="What would leave you with more" intro="One change at a time, worked out on your plan." levers={levers} />
                <SipTable rows={plan.rows} fmt={fmt} />
              </div>
            </div>
          )}
          <p className={`mt-6 max-w-[80ch] text-[12.5px] leading-5 ${muted}`}>
            Illustrative only. The steady view assumes a smooth, constant monthly-compounding return for the full period.
            Real fund returns vary and can be negative.
          </p>

          <div className="mt-16">

            <CalcSection title="What is a step-up SIP?">
              <p>
                A step-up (or top-up) SIP increases your monthly investment by a fixed percentage every year,
                instead of keeping the same amount for the whole duration. It's usually timed to match an expected
                annual salary increment, so the amount you invest grows alongside your actual capacity to invest —
                rather than staying fixed while your income rises around it.
              </p>
              <p>
                This calculator answers what that increase is actually worth: given a starting SIP, a yearly
                step-up percentage, an expected return, and a duration, what does the final corpus look like
                against a flat SIP of the same starting amount?
              </p>
            </CalcSection>

            <CalcSection title="How is step-up SIP calculated?">
              <p>
                Unlike a flat SIP, the monthly amount changes every 12 months. For year index{" "}
                <strong className="text-[#111814] dark:text-[#eef1ec]">k</strong> (starting at 0), that year's
                monthly contribution is:
              </p>
              <p className="font-mono-tech border border-[#111814]/12 px-4 py-3 text-[13px] tabular-nums text-[#111814] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]">
                SIPₖ = P₀ × (1 + step-up%)^k
              </p>
              <p>
                Each month's contribution is then added to the running balance and compounded forward at the
                monthly rate, month by month, for the rest of the duration — the same mechanics as a flat SIP,
                just with a monthly amount that resets higher at the start of every year instead of staying fixed.
              </p>
              <p>
                For example, {fmt(bodyExampleMonthly)} a month raised 10% every year, at 12% for 15 years, puts in about {fmt(bodyExample.invested)} and
                grows to about {fmt(bodyExample.value)}. Kept flat, the same SIP puts in {fmt(bodyExampleMonthly * 180)} and grows to{" "}
                <Link to="/sip-calculator" className={linkClass}>
                  about {fmt(bodyExample.flat.value)}
                </Link>
                . So the raises add {fmt(bodyExample.raises.value)}, and {fmt(bodyExample.raises.invested)} of that is extra money you put in. They have less time to
                grow than your first payments, which is why early raises are worth much more than late ones.
              </p>
            </CalcSection>

            <CalcSection title="How much should you raise your SIP every year?">
              <CalcTable
                caption={`${fmt(bodyExampleMonthly)} a month to start, at 12% a year for 15 years`}
                columns={["Yearly raise", "Last year's SIP", "You put in", "Grows to"]}
                rows={raiseRows}
              />
              <p>
                A bigger raise always shows a bigger total, but look at the last year&apos;s SIP before you pick one. At 20% a
                year you would be paying about {Math.round(1.2 ** 14)} times what you started with. A raise at or below your usual pay rise is
                the easiest to keep up.
              </p>
            </CalcSection>

            <CalcSection title="Step-up SIP vs flat SIP — which should you use?">
              <p>
                A flat SIP is simpler and easier to commit to without re-checking your budget every year. A
                step-up SIP asks more of you — a yearly decision to actually increase the amount — but it closes
                the gap between what you can invest at 25 and what you can invest at 40, instead of investing
                today's amount for the next few decades regardless of how much more you'll eventually be earning.
              </p>
              <p>
                For how a SIP's math works in the first place, see the{" "}
                <Link to="/sip-calculator" className={linkClass}>
                  SIP Calculator
                </Link>
                . For a one-time amount instead of a recurring one, see the{" "}
                <Link to="/lumpsum-calculator" className={linkClass}>
                  Lumpsum Calculator
                </Link>
                .
              </p>
            </CalcSection>

            <CalcSection title="Benefits of a step-up SIP">
              <CalcBenefitGrid
                items={[
                  { title: "Tracks rising income", text: "Keeps your investment rate proportional to your income instead of shrinking as a share of it every year you don't increase it manually." },
                  { title: "Meaningfully larger corpus", text: "You put in more each year, and every raise then has the rest of the time to grow. You start small and still end with much more than a flat SIP of the same starting amount." },
                  { title: "Low effort once set up", text: "Most fund platforms let you set the step-up percentage once at the start, rather than manually increasing the SIP amount yourself every year." },
                  { title: "Still flexible", text: "Unlike a fixed long-term commitment, the step-up rate (or the SIP itself) can usually be paused, lowered, or stopped if a year turns out tighter than expected." },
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
