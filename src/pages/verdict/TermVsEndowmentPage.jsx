import { useMemo, useState } from "react";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, faqSchema } from "@/components/seo/schema";
import VerdictSlider from "@/components/verdict/VerdictSlider";
import VerdictResult from "@/components/verdict/VerdictResult";
import VerdictChart from "@/components/verdict/VerdictChart";
import VerdictContent from "@/components/verdict/VerdictContent";
import { TERM_VS_ENDOWMENT } from "@/data/verdictContent";
import { calculateTermVsEndowment } from "@/verdict/logic/termVsEndowment";
import { VERDICT_DEFAULTS } from "@/verdict/defaults";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";
import { useSettings } from "@/context/SettingsContext";

const D = VERDICT_DEFAULTS.termVsEndowment;

export default function TermVsEndowmentPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const inr = (rupees) => exampleAmount(rupees, currency);
  const fmt = (v) => formatCurrency(v, currency);
  const content = useMemo(() => TERM_VS_ENDOWMENT(currency), [currency]);

  const [annualPremiumBudget, setAnnualPremiumBudget] = useState(() => inr(D.annualPremiumBudget));
  const [termPremium, setTermPremium] = useState(() => inr(D.termPremium));
  const [years, setYears] = useState(D.years);
  const [investReturnPct, setInvestReturnPct] = useState(D.investReturnPct);
  const [endowmentReturnPct, setEndowmentReturnPct] = useState(D.endowmentReturnPct);

  const result = useMemo(
    () => calculateTermVsEndowment({ annualPremiumBudget, termPremium, years, investReturnPct, endowmentReturnPct }),
    [annualPremiumBudget, termPremium, years, investReturnPct, endowmentReturnPct]
  );

  const headline = result.winner === "termInvest"
    ? `Term + Invest wins by ${fmt(Math.abs(result.gap))}`
    : `The endowment/ULIP wins by ${fmt(Math.abs(result.gap))}`;

  const reasoning = result.tone === "caution"
    ? "On maturity value alone the two paths land close together — so the deciding factor is how much cover each gives your family, and whether your assumed returns match a real policy illustration."
    : result.winner === "termInvest"
    ? `Investing the premium difference at ${investReturnPct}% outgrows the endowment/ULIP's ${endowmentReturnPct}% by enough to overcome the endowment putting more money in each year — and a term plan typically gives your family far more cover for the same premium.`
    : `Your assumed endowment/ULIP return (${endowmentReturnPct}%) is close enough to your market return assumption (${investReturnPct}%) that the bundled policy edges ahead here — worth double-checking those numbers against a real illustration.`;

  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
    <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-12">
      <Seo
        title="Endowment Plan vs Term Insurance vs ULIP: Which Is Better?"
        description="Endowment plan vs term insurance vs ULIP: what an endowment really returns (often 4–6%), what the same premium grows to under each, and which suits you."
        path="/verdict/term-vs-endowment"
        jsonLd={[
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Verdict", path: "/verdict" },
          { name: "Term Insurance vs Endowment/ULIP", path: "/verdict/term-vs-endowment" },
        ]),
        faqSchema(content.faqs.map((f) => ({ question: f.q, answer: f.a }))),
      ]}
      />

      <span className="text-[13px] font-semibold text-[#047857] dark:text-[#34d399]">Verdict</span>
      <h1 className="font-display mt-2 text-[32px] font-extrabold leading-tight tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec] sm:text-[40px]">Term Insurance vs Endowment/ULIP</h1>
      <p className="mt-3 max-w-[52ch] text-[15px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
        Same premium budget, two paths: a cheap term plan plus investing the rest, or one bundled endowment/ULIP policy. We simulate both to maturity.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-7 border border-[#111814]/12 bg-[#ffffff] p-7 dark:border-[#eef1ec]/12 dark:bg-[#0b1210]">
          <VerdictSlider label="Total annual premium budget" value={annualPremiumBudget} onChange={setAnnualPremiumBudget} min={inr(10000)} max={inr(300000)} step={inr(1000)} format={fmt} />
          <VerdictSlider label="Term insurance premium (for real cover)" value={termPremium} onChange={setTermPremium} min={inr(2000)} max={inr(100000)} step={inr(500)} format={fmt} />
          <VerdictSlider label="Policy / investment horizon" value={years} onChange={setYears} min={5} max={35} step={1} suffix=" yrs" />
          <VerdictSlider label="Expected market return (term + invest)" value={investReturnPct} onChange={setInvestReturnPct} min={4} max={20} step={0.5} suffix="%" />
          <VerdictSlider label="Expected endowment/ULIP return (net of charges)" value={endowmentReturnPct} onChange={setEndowmentReturnPct} min={3} max={9} step={0.1} suffix="%" />
        </div>

        <div className="space-y-6">
          <VerdictResult
            tone={result.tone}
            headline={headline}
            reasoning={reasoning}
            fmt={fmt}
            a={{ label: "Term + invest", value: result.maturityTermInvest }}
            b={{ label: "Endowment / ULIP", value: result.maturityEndowment }}
          />

          <div className="border border-[#111814]/12 bg-[#ffffff] p-6 dark:border-[#eef1ec]/12 dark:bg-[#0b1210]">
            <p className="text-[12.5px] font-semibold text-[#111814]/60 dark:text-[#eef1ec]/60">Maturity value over time</p>
            <div className="mt-5">
              <VerdictChart data={result.series} keys={["termInvest", "endowment"]} colors={["#047857", "#9a3412"]} labels={["Term + invest", "Endowment / ULIP"]} />
            </div>
          </div>

        </div>
      </div>
      <VerdictContent content={content} />
    </div>
    </div>
  );
}
