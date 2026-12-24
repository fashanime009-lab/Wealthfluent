import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, faqSchema } from "@/components/seo/schema";
import Animated3D from "@/components/ui/Animated3D";
import SliderField from "@/components/calculators/SliderField";
import VerdictPanel from "@/components/verdict/VerdictPanel";
import VerdictContent from "@/components/verdict/VerdictContent";
import { INSURANCE_NEED } from "@/data/verdictContent";
import needPoints from "@/data/insuranceNeedPoints.json";
import { calculateInsuranceNeed } from "@/verdict/logic/insuranceNeed";
import { VERDICT_DEFAULTS } from "@/verdict/defaults";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";
import { useSettings } from "@/context/SettingsContext";

const D = VERDICT_DEFAULTS.insuranceNeed;
const EXAMPLE = calculateInsuranceNeed(D);

const ink = "text-[#111814] dark:text-[#eef1ec]";
const muted = "text-[#111814]/60 dark:text-[#eef1ec]/60";
const green = "text-[#047857] dark:text-[#34d399]";
const card = "rounded-2xl border border-[#111814]/10 bg-[#ffffff] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]";

// The hero's 3D: the tool's opening example. The blocks are what the family
// would need (income, loans, goals); the umbrella has one panel for each block
// and only the panels already paid for have cloth. 10,00,000 rupees each
// (finaiw-3d-animation/scripts/insneed_scene.py). Labels are HTML over the
// video, placed from the camera's projection.
function HeroUmbrella({ money }) {
  const { umbrella, stack, unit, needCount, haveCount } = needPoints;
  const chip =
    "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";
  const label = (point, text, value) => (
    <div className={chip} style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }}>
      <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>{text}</p>
      <p className={`font-mono-tech text-[13px] font-semibold leading-5 tabular-nums ${ink}`}>{value}</p>
    </div>
  );
  return (
    <div className="hidden lg:block">
      <div className="relative -my-4">
        <Animated3D
          name="insurance-umbrella"
          label={`3D view of the example. The family would need ${needCount} blocks of money. The umbrella over their home has cloth on only ${haveCount} of its ${needCount} panels.`}
          fade="radial-gradient(54% 60% at 50% 50%, #000 72%, transparent 100%)"
        />
        {label(umbrella, "Already have", money(EXAMPLE.totalHave))}
        {label(stack, "Family would need", money(EXAMPLE.totalNeed))}
      </div>
      <p className={`relative -mt-6 text-center text-[12.5px] leading-5 ${muted}`}>
        The example below. Green is income, red is loans, gold is goals.
        <br />
        Each block or umbrella panel is {money(unit)}.
      </p>
    </div>
  );
}

export default function InsuranceNeedPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const inr = (rupees) => exampleAmount(rupees, currency);
  const fmt = (v) => formatCurrency(v, currency);
  const content = useMemo(() => INSURANCE_NEED(currency), [currency]);

  const [annualIncome, setAnnualIncome] = useState(() => inr(D.annualIncome));
  const [incomeReplacementYears, setIncomeReplacementYears] = useState(D.incomeReplacementYears);
  const [outstandingLoans, setOutstandingLoans] = useState(() => inr(D.outstandingLoans));
  const [futureGoalsCost, setFutureGoalsCost] = useState(() => inr(D.futureGoalsCost));
  const [existingSavings, setExistingSavings] = useState(() => inr(D.existingSavings));
  const [existingCover, setExistingCover] = useState(() => inr(D.existingCover));

  const [result, changes] = useMemo(() => {
    const inputs = { annualIncome, incomeReplacementYears, outstandingLoans, futureGoalsCost, existingSavings, existingCover };
    const need = (change) => calculateInsuranceNeed({ ...inputs, ...change }).additionalCoverNeeded;
    const fewerYears = Math.max(3, incomeReplacementYears - 5);
    const now = calculateInsuranceNeed(inputs);
    return [
      now,
      [
        { label: "Your loans were paid off", value: need({ outstandingLoans: 0 }) },
        { label: `They needed ${fewerYears} years of income, not ${incomeReplacementYears}`, value: need({ incomeReplacementYears: fewerYears }) },
        { label: "They could live on 70% of your income", value: need({ annualIncome: annualIncome * 0.7 }) },
      ].filter((c) => c.value < now.additionalCoverNeeded),
    ];
  }, [annualIncome, incomeReplacementYears, outstandingLoans, futureGoalsCost, existingSavings, existingCover]);

  const covered = result.isAdequate;
  const spare = result.totalHave - result.totalNeed;
  const lead = !covered ? "More cover you need" : spare > 0 ? "You're covered, with this to spare" : "You're covered exactly. The gap is";
  const figure = fmt(covered ? spare : result.additionalCoverNeeded);
  const headline = covered ? "You're adequately covered" : `You need ${figure} more cover`;
  const tag = covered ? "Covered" : result.tone === "caution" ? "Small gap" : "Meaningful gap";
  const reasoning = covered
    ? "Your savings and life cover already meet what your family would need. Check again after a new loan, a child or a pay rise."
    : `That's ${(result.additionalCoverNeeded / annualIncome).toFixed(1)} years of your income. A term plan is usually the cheapest way to cover it.`;

  return (
    <div className="relative overflow-hidden bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="How Much Term Insurance Do You Need? Calculator"
        description="Work out the term insurance cover you actually need from your income, loans, goals and savings — the needs-based method, not a flat multiple. Free."
        path="/verdict/insurance-need"
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Verdict", path: "/verdict" },
            { name: "How Much Term Life Insurance Do You Need?", path: "/verdict/insurance-need" },
          ]),
          faqSchema(content.faqs.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:px-12 lg:py-10">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_480px]">
          <div>
            <Link
              to="/verdict"
              className={`inline-flex rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}
            >
              Verdict · insurance
            </Link>
            <h1 className={`font-display mt-4 text-[40px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px] ${ink}`}>
              How much term insurance <span className={green}>do you need?</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
              Not &quot;10 times your income&quot;, but what your own family would have to replace if you weren&apos;t there,
              minus what they already have.
            </p>
          </div>
          <HeroUmbrella money={(rupees) => fmt(inr(rupees))} />
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:mt-6 lg:grid-cols-[1fr_1.05fr]">
          <div className={`space-y-7 p-6 shadow-[0_20px_40px_-28px_rgba(40,40,20,0.25)] sm:p-7 ${card}`}>
            <h2 className={`font-display text-[17px] font-bold ${ink}`}>What your family would need</h2>
            <SliderField label="Your yearly income" value={annualIncome} onChange={setAnnualIncome} min={inr(200000)} max={inr(10000000)} step={inr(50000)} format={fmt} />
            <SliderField label="Years to replace it" value={incomeReplacementYears} onChange={(v) => setIncomeReplacementYears(Math.round(v))} min={5} max={30} suffix=" yrs" hint="Often until your youngest child can earn." />
            <SliderField label="Loans you owe" value={outstandingLoans} onChange={setOutstandingLoans} min={0} max={inr(20000000)} step={inr(100000)} format={fmt} hint="Home, car, personal and education loans" />
            <SliderField label="Big goals ahead" value={futureGoalsCost} onChange={setFutureGoalsCost} min={0} max={inr(10000000)} step={inr(100000)} format={fmt} hint="Such as a child's education or wedding" />
            <h2 className={`font-display border-t border-[#111814]/10 pt-6 text-[17px] font-bold dark:border-[#eef1ec]/10 ${ink}`}>What they already have</h2>
            <SliderField label="Savings to use" value={existingSavings} onChange={setExistingSavings} min={0} max={inr(20000000)} step={inr(100000)} format={fmt} hint="Leave out the home you live in." />
            <SliderField label="Life cover" value={existingCover} onChange={setExistingCover} min={0} max={inr(20000000)} step={inr(100000)} format={fmt} hint="Cover from your job usually ends when the job does." />
          </div>

          <div className="space-y-5">
            <VerdictPanel
              tone={result.tone}
              tag={tag}
              lead={lead}
              figure={figure}
              headline={headline}
              reasoning={reasoning}
              fmt={fmt}
              sides={[
                {
                  label: "Your family would need",
                  value: result.totalNeed,
                  color: "green",
                  note: `Income ${fmt(result.incomeReplacement)}, loans ${fmt(outstandingLoans)}, goals ${fmt(futureGoalsCost)}`,
                },
                {
                  label: "They already have",
                  value: result.totalHave,
                  color: "gold",
                  rest: { label: "Still missing", value: result.additionalCoverNeeded },
                  note: `Savings ${fmt(existingSavings)}, life cover ${fmt(existingCover)}`,
                },
              ]}
            />
            {!covered && (
              <div className={`p-6 sm:p-7 ${card}`}>
                <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>You&apos;d need less if&hellip;</h2>
                <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>The extra cover you&apos;d need with one thing changed.</p>
                <dl className="mt-4 space-y-2.5">
                  {changes.map((c) => (
                    <div key={c.label} className="flex items-center justify-between gap-4 rounded-xl bg-[#f6f7f3] px-4 py-3 dark:bg-[#0b1210]">
                      <dt className={`min-w-0 text-[13.5px] font-semibold ${ink}`}>{c.label}</dt>
                      <dd className={`text-right font-mono-tech text-[16px] font-semibold tabular-nums ${green}`}>{c.value > 0 ? fmt(c.value) : "None"}</dd>
                    </div>
                  ))}
                </dl>
                <p className={`mt-4 text-[13.5px] leading-6 ${muted}`}>
                  This is a simple sum. It leaves out rising prices, which would raise the need, and any returns your family
                  earns on the payout, which would lower it.
                </p>
              </div>
            )}
          </div>
        </div>

        <VerdictContent content={content} className="mx-auto mt-16 max-w-[860px] space-y-12" />
      </div>
    </div>
  );
}
