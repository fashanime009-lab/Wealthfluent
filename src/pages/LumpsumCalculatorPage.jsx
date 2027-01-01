import { useSettings } from "../context/SettingsContext";
import { formatCurrency } from "../utils/currency";
import { assumptionsFor, defaultFor } from "@/data/calculatorDefaults";
import useDefaultableField, { useAssumptionField, useFieldBounds } from "@/hooks/useDefaultableField";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import SliderField from "@/components/calculators/SliderField";
import Doublings from "@/components/lumpsum/Doublings";
import LumpBudget from "@/components/lumpsum/LumpBudget";
import LumpStage from "@/components/lumpsum/LumpStage";
import LumpTable from "@/components/lumpsum/LumpTable";
import NowOrSpread from "@/components/lumpsum/NowOrSpread";
import TreeScene from "@/components/lumpsum/TreeScene";
import PlanLevers from "@/components/plan/PlanLevers";
import { card, green, ink, muted } from "@/components/plan/styles";
import { growLump, monthsToDouble } from "@/services/calculators/lumpsum";
import CalcSection from "@/components/calculators/CalcSection";
import CalcTable from "@/components/calculators/CalcTable";
import { calcStrongClass } from "@/components/calculators/calcStyles";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";

const linkClass =
  "font-semibold text-[#111814] underline decoration-[#111814]/25 underline-offset-4 dark:text-[#eef1ec] dark:decoration-[#eef1ec]/25";

// Shared by the worked examples in the body copy below, mirroring the live
// calculator's own monthly-compounding formula (and a matching SIP future-
// value formula for the comparison section) so the figures render in
// whichever currency formatCurrency() is given.
const lumpFVOf = (p, annualReturn, years) => Math.round(p * Math.pow(1 + annualReturn / 12 / 100, years * 12));
const sipFVOf = (monthly, annualReturn, years) => {
  const r = annualReturn / 12 / 100;
  const n = years * 12;
  if (r === 0) return Math.round(monthly * n);
  return Math.round(monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r));
};

const FAQ_ITEMS = [
  { q: "What is a lumpsum investment?", a: "A lumpsum investment is a single, one-time investment of a large amount — a bonus, maturity proceeds, or savings — rather than smaller amounts invested regularly. The whole amount starts compounding from day one." },
  { q: "Is lumpsum better than SIP?", a: "If the money is already available, a steady-return calculation always favours investing it all at once, since every unit starts earning sooner. A SIP's real advantage isn't a higher return — it's spreading your entry points so you're not investing everything right before a downturn, which a fixed return can't show. The comparison on this page tests both on real US markets since 1928." },
  { q: "How is compounding frequency assumed here?", a: "Monthly, to match the convention used by this site's SIP Calculator — so a lumpsum and a SIP result are directly comparable on the same assumption. Some calculators assume annual compounding instead, which gives a slightly different number for the same inputs; always check which convention you're comparing against." },
  { q: "Is lumpsum investment taxed differently from SIP?", a: "No — a lumpsum investment in mutual funds is taxed the same way as SIP units: as capital gains, short or long-term depending on the holding period, not as income. The tax treatment doesn't change based on whether you invested all at once or in installments." },
  { q: "What's a realistic return rate to assume?", a: "That depends entirely on where the lumpsum goes — equity, debt, or a mix. There's no single 'correct' rate; run the calculator at a conservative and an optimistic rate to see the range, rather than trusting one number." },
  { q: "What is an STP?", a: "A systematic transfer plan. You put the lumpsum into a low-risk fund, such as a liquid fund, and a fixed amount moves automatically into an equity fund every week or month. It spreads your entry into the market like a SIP, while the money waiting to be moved still earns a modest return." },
];

// Changes that would leave the visitor with more, each worked out in full.
function findLevers({ inputs, value, fmt, bounds, set }) {
  const { amount, rate, years } = inputs;
  const levers = [];
  const add = (label, change, note, apply) => {
    const next = growLump({ ...inputs, ...change }).value;
    if (next - value >= 1) levers.push({ label, result: `${fmt(next - value)} more, ${fmt(next)} in all`, note, apply });
  };
  if (years + 5 <= bounds.years.max) add("Leave it 5 years longer", { years: years + 5 }, "Without putting in anything more.", () => set.years(years + 5));
  if (rate + 1 <= bounds.rate.max) add("Pay 1% less in fund fees", { rate: rate + 1 }, "If the fund earns the same before fees. Compare the expense ratio before you pick one.", () => set.rate(rate + 1));
  const extra = Math.max(1, Math.round((amount * 0.2) / bounds.amount.step)) * bounds.amount.step;
  if (amount + extra <= bounds.amount.max) add(`Put in ${fmt(extra)} more`, { amount: amount + extra }, `${fmt(amount + extra)} from the start.`, () => set.amount(amount + extra));
  return levers;
}

export default function LumpsumCalculatorPage() {
  const [lumpsum, setLumpsum] = useDefaultableField("lumpsum", "principal");
  const [annualReturn, setAnnualReturn] = useAssumptionField("equityReturn");
  const [years, setYears] = useDefaultableField("lumpsum", "years");
  const principalBounds = useFieldBounds("lumpsum", "principal");
  const annualReturnBounds = useFieldBounds("lumpsum", "annualReturn");
  const yearsBounds = useFieldBounds("lumpsum", "years");
  const [prices, setPrices] = useAssumptionField("inflation");
  const { settings } = useSettings();

  const fmt = (v) => formatCurrency(v, settings.currency);
  const { equityReturn } = assumptionsFor(settings.currency);

  const inputs = { amount: lumpsum, rate: annualReturn, years };
  const { rows, value } = growLump(inputs);
  const doubles = monthsToDouble(annualReturn);
  const levers =
    lumpsum > 0
      ? findLevers({ inputs, value, fmt, bounds: { amount: principalBounds, rate: annualReturnBounds, years: yearsBounds }, set: { amount: setLumpsum, rate: setAnnualReturn, years: setYears } })
      : [];

  // Worked examples from this currency's default amount and return
  // assumption (they used to be FX-converted rupees at a fixed 12%).
  const examplePrincipal = defaultFor("lumpsum", "principal", settings.currency);
  const example1FV = lumpFVOf(examplePrincipal, equityReturn, 10);
  const exampleLumpPrincipal = examplePrincipal * 6;
  const lumpExample = lumpFVOf(exampleLumpPrincipal, equityReturn, 5);
  const exampleSipMonthly = exampleLumpPrincipal / 60;
  const sipExample = sipFVOf(exampleSipMonthly, equityReturn, 5);
  const monthlyFactor = Math.pow(1 + equityReturn / 12 / 100, 120);

  const tableRates = [...new Set([Math.max(equityReturn - 6, 2), equityReturn - 3, equityReturn])];
  const growthRows = [5, 10, 15, 20, 25].map((y) => [
    `${y} years`,
    ...tableRates.map((rate) => fmt(lumpFVOf(examplePrincipal, rate, y))),
  ]);

  return (
    <>
      <Seo
        title="Lumpsum Calculator: One-Time Investment Returns"
        description="Calculate the maturity value of a one-time (lumpsum) mutual fund investment. Free, no signup — see future value and total returns instantly."
        path="/lumpsum-calculator"
        keywords="lumpsum calculator, lumpsum investment calculator, mutual fund lumpsum calculator, one time investment calculator"
        jsonLd={[
        calculatorSchema({
          name: "Lumpsum Calculator",
          description: "Calculate the maturity value of a one-time (lumpsum) mutual fund investment.",
          path: "/lumpsum-calculator",
        }),
        faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        howToSchema({
          name: "How to Use the Lumpsum Calculator",
          description: "Calculate the future value of a one-time mutual fund investment, compounded monthly.",
          steps: [
            { name: "Enter your lumpsum amount", text: "Enter the one-time amount you're investing in the Lumpsum amount field." },
            { name: "Enter the expected rate of return", text: "Enter your expected annual rate of return as a percentage in the Expected return a year field." },
            { name: "Enter the investment duration", text: "Enter how many years the investment will grow in the Time field." },
            { name: "View your result instantly", text: "The calculator instantly shows the future value of your investment." },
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
                Lumpsum <span className={green}>Calculator</span>
              </h1>
              <p className="mt-4 max-w-[60ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                See what a one-time investment becomes, compounded monthly. Then settle the harder question: put it all in today, or bit by bit?
              </p>
            </div>
            <TreeScene amount={examplePrincipal} fmt={fmt} />
          </div>

          <LumpBudget amount={lumpsum} onUse={setLumpsum} fmt={fmt} />

          <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
            <div className={`p-6 sm:p-7 ${card}`}>
              <div className="space-y-7">
                <SliderField label="Lumpsum amount" value={lumpsum} onChange={setLumpsum} {...principalBounds} format={fmt} />
                <SliderField label="Expected return a year" value={annualReturn} onChange={setAnnualReturn} {...annualReturnBounds} suffix="%" hint="Sample value. Enter your own." />
                <SliderField label="Time" value={years} onChange={setYears} {...yearsBounds} suffix={years === 1 ? " yr" : " yrs"} />
              </div>
              <div className="mt-7 border-t border-[#111814]/10 pt-6 dark:border-[#eef1ec]/10">
                <SliderField label="Prices rise each year by" value={prices} onChange={setPrices} min={0} max={15} step={0.5} suffix="%" hint="Only used to show what the money would buy today." />
              </div>
            </div>
            <div className="lg:sticky lg:top-24">
              <LumpStage amount={lumpsum} value={value} rate={annualReturn} years={years} today={value / (1 + prices / 100) ** years} inflation={prices} fmt={fmt} />
              {value > 0 && (
                <div className="mt-4">
                  <PostResultPrompt label="Future value of your investment" value={fmt(value)} route="/lumpsum-calculator" />
                </div>
              )}
            </div>
          </div>

          {lumpsum > 0 && (
            <div className="mt-6 space-y-5 lg:space-y-6">
              <NowOrSpread amount={lumpsum} fmt={fmt} />
              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
                <PlanLevers title="What would leave you with more" intro="One change at a time, worked out on your money." levers={levers} />
                {doubles !== null && <Doublings amount={lumpsum} months={doubles} years={years} fmt={fmt} />}
              </div>
              <LumpTable rows={rows} inflation={prices} fmt={fmt} />
            </div>
          )}
          <p className={`mt-6 max-w-[80ch] text-[12.5px] leading-5 ${muted}`}>
            Illustrative only. The steady view assumes a smooth, constant monthly-compounding return for the full period. Real
            fund returns vary from year to year and can be negative.
          </p>

          <div className="mt-16">

            <CalcSection title="What is a lumpsum investment?">
              <p>
                A lumpsum investment puts a single, large amount into a mutual fund in one go — a bonus, maturity
                proceeds from another investment, or savings you've already built up — instead of spreading it
                across smaller monthly installments. The entire amount starts compounding immediately.
              </p>
              <p>
                This calculator answers the question a lumpsum decision actually needs answered: given an amount,
                an expected return, and a time horizon, what does it grow to?
              </p>
            </CalcSection>

            <CalcSection title="How is lumpsum future value calculated?">
              <p>With monthly compounding, the formula is:</p>
              <p className="font-mono-tech border border-[#111814]/12 px-4 py-3 text-[13px] tabular-nums text-[#111814] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]">
                FV = P × (1 + r)^n
              </p>
              <p>
                Here <strong className="text-[#111814] dark:text-[#eef1ec]">P</strong> is the lumpsum amount,{" "}
                <strong className="text-[#111814] dark:text-[#eef1ec]">r</strong> is the monthly rate of return (the
                annual rate divided by 12, then by 100), and{" "}
                <strong className="text-[#111814] dark:text-[#eef1ec]">n</strong> is the number of months (years ×
                12).
              </p>
              <p>
                For {fmt(examplePrincipal)} invested at {equityReturn}% for 10 years: r = {equityReturn} ÷ 12 ÷ 100, n = 120 months, so
                (1 + r)^120 ≈ {monthlyFactor.toFixed(4)} — multiplying by {fmt(examplePrincipal)} gives about {fmt(example1FV)}, the same figure the
                calculator above produces for those defaults.
              </p>
              <p>
                This calculator compounds monthly to match the convention used by the{" "}
                <Link to="/sip-calculator" className={linkClass}>
                  SIP Calculator
                </Link>{" "}
                on this site, so the two are directly comparable on the same assumption — some calculators elsewhere
                assume annual compounding instead, which gives a slightly different number for identical inputs.
              </p>
            </CalcSection>

            <CalcSection title="Lumpsum vs SIP — which is better?">
              <p>
                With a steady, assumed return, a lumpsum always wins on paper — every unit starts earning sooner
                than it would in a SIP's spread-out installments. Investing {fmt(exampleLumpPrincipal)} as a lumpsum for 5 years at
                {" "}{equityReturn}% grows to about {fmt(lumpExample)}; the same amount as a {fmt(exampleSipMonthly)} monthly SIP over those 5 years grows to
                about {fmt(sipExample)}, because most of the money hasn't started earning yet in the early months.
              </p>
              <p>
                But that gap is a property of assuming a smooth, constant return — real markets fall as well as
                rise, and a lumpsum invested right before a downturn has no averaging to soften the hit. A SIP's
                real advantage isn't a higher expected return; it's spreading entry points across highs and lows.
              </p>
              <p>
                For the full comparison, including the middle path of investing part now and staggering the rest,
                read the{" "}
                <Link to="/learn/sip-vs-lump-sum" className={linkClass}>
                  SIP vs Lump Sum
                </Link>{" "}
                lesson.
              </p>
            </CalcSection>

            <CalcSection title="What a lumpsum grows to">
              <CalcTable
                caption={`${fmt(examplePrincipal)} invested once, compounded monthly`}
                columns={["Years", ...tableRates.map((rate) => `At ${rate}%`)]}
                rows={growthRows}
              />
              <p>
                The longer the money stays invested, the more the rate matters: the gap between the columns is
                small at five years and large at twenty-five.
              </p>
            </CalcSection>

            <CalcSection title="Investing a large lumpsum: the STP route">
              <p>
                If you're nervous about putting a large amount into equity on one day, a{" "}
                <strong className={calcStrongClass}>systematic transfer plan (STP)</strong> is a common middle path. You
                place the lumpsum in a liquid or short-term debt fund, and a fixed amount moves into an equity fund
                every week or month, often over 6 to 12 months. You get the averaging of a SIP while the waiting
                money still earns something.
              </p>
              <p>
                Match the destination to when you need the money: debt or liquid funds for goals within about three
                years, a hybrid fund for three to five, and equity for five years or more.
              </p>
            </CalcSection>

            <CalcSection title="When a lumpsum makes sense">
              <CalcBenefitGrid
                items={[
                  { title: "Already have the money", text: "A bonus, inheritance, or maturity payout — money that exists today, rather than income you're yet to earn, is the natural case for a lumpsum." },
                  { title: "Longer time to compound", text: "The full amount starts earning from day one, instead of each installment compounding for a progressively shorter period." },
                  { title: "Fewer ongoing decisions", text: "One decision, made once — no recurring mandate to manage or keep funded every month." },
                  { title: "Best paired with a plan", text: "A lumpsum into a volatile asset class right before a downturn has no averaging to fall back on — splitting a very large amount across a few months is a common middle ground." },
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
