import { useMemo, useState } from "react";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, faqSchema } from "@/components/seo/schema";
import VerdictSlider from "@/components/verdict/VerdictSlider";
import VerdictResult from "@/components/verdict/VerdictResult";
import VerdictContent from "@/components/verdict/VerdictContent";
import { INSURANCE_NEED } from "@/data/verdictContent";
import { calculateInsuranceNeed } from "@/verdict/logic/insuranceNeed";
import { VERDICT_DEFAULTS } from "@/verdict/defaults";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";
import { useSettings } from "@/context/SettingsContext";

const D = VERDICT_DEFAULTS.insuranceNeed;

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

  const result = useMemo(
    () => calculateInsuranceNeed({ annualIncome, incomeReplacementYears, outstandingLoans, futureGoalsCost, existingSavings, existingCover }),
    [annualIncome, incomeReplacementYears, outstandingLoans, futureGoalsCost, existingSavings, existingCover]
  );

  const headline = result.isAdequate ? "You're adequately covered" : `You need ${fmt(result.additionalCoverNeeded)} more cover`;
  const reasoning = result.isAdequate
    ? "Your existing cover and savings already meet or exceed what your dependents would need if something happened to you."
    : "This gap is what a term policy should cover — the difference between what your dependents would need and what you currently have.";

  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
    <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-12">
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

      <span className="text-[13px] font-semibold text-[#047857] dark:text-[#34d399]">Verdict</span>
      <h1 className="font-display mt-2 text-[32px] font-extrabold leading-tight tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec] sm:text-[40px]">How Much Term Insurance Do You Need?</h1>
      <p className="mt-3 max-w-[52ch] text-[15px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
        Not "10x your income" — the actual number, based on what your dependents would really need to replace.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-7 border border-[#111814]/12 bg-[#ffffff] p-7 dark:border-[#eef1ec]/12 dark:bg-[#0b1210]">
          <VerdictSlider label="Your annual income" value={annualIncome} onChange={setAnnualIncome} min={inr(200000)} max={inr(10000000)} step={inr(50000)} format={fmt} />
          <VerdictSlider label="Years of income to replace" value={incomeReplacementYears} onChange={setIncomeReplacementYears} min={5} max={30} suffix=" yrs" />
          <VerdictSlider label="Outstanding loans" value={outstandingLoans} onChange={setOutstandingLoans} min={0} max={inr(20000000)} step={inr(100000)} format={fmt} />
          <VerdictSlider label="Future goals (education, marriage)" value={futureGoalsCost} onChange={setFutureGoalsCost} min={0} max={inr(10000000)} step={inr(100000)} format={fmt} />
          <VerdictSlider label="Existing savings & investments" value={existingSavings} onChange={setExistingSavings} min={0} max={inr(20000000)} step={inr(100000)} format={fmt} />
          <VerdictSlider label="Existing life cover" value={existingCover} onChange={setExistingCover} min={0} max={inr(20000000)} step={inr(100000)} format={fmt} />
        </div>

        <div className="space-y-6">
          <VerdictResult
            tone={result.tone}
            headline={headline}
            reasoning={reasoning}
            fmt={fmt}
            a={{ label: "What you'd need", value: result.totalNeed }}
            b={{ label: "What you have", value: result.totalHave }}
          />

        </div>
      </div>
      <VerdictContent content={content} />
    </div>
    </div>
  );
}
