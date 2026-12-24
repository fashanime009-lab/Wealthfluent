import { useMemo, useState } from "react";
import Seo, { SITE_URL } from "@/components/seo/Seo";
import ShareResult from "@/components/share/ShareResult";
import { drawVerdictShareCard } from "@/components/share/drawVerdictShareCard";
import { breadcrumbSchema, faqSchema } from "@/components/seo/schema";
import VerdictSlider from "@/components/verdict/VerdictSlider";
import VerdictResult from "@/components/verdict/VerdictResult";
import VerdictContent from "@/components/verdict/VerdictContent";
import { LEASE_VS_BUY } from "@/data/verdictContent";
import { calculateLeaseVsBuy } from "@/verdict/logic/leaseVsBuy";
import { VERDICT_DEFAULTS } from "@/verdict/defaults";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";
import { useSettings } from "@/context/SettingsContext";

const D = VERDICT_DEFAULTS.leaseVsBuy;

export default function LeaseVsBuyPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const inr = (rupees) => exampleAmount(rupees, currency);
  const fmt = (v) => formatCurrency(v, currency);
  const content = useMemo(() => LEASE_VS_BUY(currency), [currency]);

  const [carPrice, setCarPrice] = useState(() => inr(D.carPrice));
  const [downPaymentPct, setDownPaymentPct] = useState(D.downPaymentPct);
  const [loanRate, setLoanRate] = useState(D.loanRate);
  const [loanTenureYears, setLoanTenureYears] = useState(D.loanTenureYears);
  const [monthlyLease, setMonthlyLease] = useState(() => inr(D.monthlyLease));
  const [dueAtSigning, setDueAtSigning] = useState(() => inr(D.dueAtSigning));
  const [depreciationPct, setDepreciationPct] = useState(D.depreciationPct);
  const [investReturnPct, setInvestReturnPct] = useState(D.investReturnPct);
  const [years, setYears] = useState(D.years);

  const result = useMemo(
    () => calculateLeaseVsBuy({ carPrice, downPaymentPct, loanRate, loanTenureYears, monthlyLease, dueAtSigning, depreciationPct, investReturnPct, years }),
    [carPrice, downPaymentPct, loanRate, loanTenureYears, monthlyLease, dueAtSigning, depreciationPct, investReturnPct, years]
  );

  const headline = result.winner === "buy"
    ? `Buying wins by ${fmt(Math.abs(result.gap))}`
    : `Leasing wins by ${fmt(Math.abs(result.gap))}`;

  const reasoning = result.tone === "caution"
    ? "Close enough that either is reasonable — leasing gives flexibility to upgrade, buying gives you an asset at the end."
    : result.winner === "buy"
    ? "You end up owning a depreciated but real asset, and it's worth more than what leasing would've let you invest instead."
    : "Leasing's lower monthly cost, invested consistently, outgrows the depreciated resale value you'd own by buying.";

  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
    <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-12">
      <Seo
        title="Lease vs Buy a Car Calculator – Which Costs Less?"
        description="Should you lease or buy your next car? Compares real net worth over time, not just the monthly payment. Free calculator, no signup."
        path="/verdict/lease-vs-buy-car"
        jsonLd={[
        breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Verdict", path: "/verdict" },
          { name: "Lease vs Buy a Car Calculator", path: "/verdict/lease-vs-buy-car" },
        ]),
        faqSchema(content.faqs.map((f) => ({ question: f.q, answer: f.a }))),
      ]}
      />

      <span className="text-[13px] font-semibold text-[#047857] dark:text-[#34d399]">Verdict</span>
      <h1 className="font-display mt-2 text-[32px] font-extrabold leading-tight tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec] sm:text-[40px]">Lease vs Buy a Car</h1>
      <p className="mt-3 max-w-[52ch] text-[15px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
        Leasing's lower monthly payment is obvious. What it costs you in the long run isn't — until you run the numbers.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-7 border border-[#111814]/12 bg-[#ffffff] p-7 dark:border-[#eef1ec]/12 dark:bg-[#0b1210]">
          <VerdictSlider label="Car price" value={carPrice} onChange={setCarPrice} min={inr(300000)} max={inr(8000000)} step={inr(50000)} format={fmt} />
          <VerdictSlider label="Down payment (if buying)" value={downPaymentPct} onChange={setDownPaymentPct} min={0} max={50} suffix="%" />
          <VerdictSlider label="Loan interest rate" value={loanRate} onChange={setLoanRate} min={5} max={16} step={0.1} suffix="%" />
          <VerdictSlider label="Loan tenure" value={loanTenureYears} onChange={setLoanTenureYears} min={1} max={7} suffix=" yrs" />
          <VerdictSlider label="Monthly lease payment" value={monthlyLease} onChange={setMonthlyLease} min={inr(3000)} max={inr(150000)} step={inr(500)} format={fmt} />
          <VerdictSlider label="Due at signing (lease)" value={dueAtSigning} onChange={setDueAtSigning} min={0} max={inr(500000)} step={inr(5000)} format={fmt} />
          <VerdictSlider label="Annual depreciation" value={depreciationPct} onChange={setDepreciationPct} min={5} max={25} suffix="%" />
          <VerdictSlider label="Expected investment return" value={investReturnPct} onChange={setInvestReturnPct} min={4} max={18} suffix="%" />
          <VerdictSlider label="Time horizon" value={years} onChange={setYears} min={1} max={7} suffix=" yrs" />
        </div>

        <div className="space-y-6">
          <VerdictResult
            tone={result.tone}
            headline={headline}
            reasoning={reasoning}
            fmt={fmt}
            a={{ label: "Buying", value: result.buyerNetWorth, note: `Resale value ${fmt(result.carResaleValue)}` }}
            b={{ label: "Leasing & investing", value: result.lesseeNetWorth }}
          />

          <ShareResult
            title="Share this verdict"
            privacyNote="The link goes to this tool and the card shows the verdict headline — never the numbers you entered."
            shareUrl={`${SITE_URL}/verdict/lease-vs-buy-car`}
            shareText={`Lease vs Buy a Car verdict: ${headline}. Run your own numbers:`}
            drawCard={(ctx, size) => drawVerdictShareCard(ctx, size, { label: "Lease vs Buy a Car", headline })}
            fileName="finaiw-lease-vs-buy-car.png"
            analyticsContext="verdict_lease_vs_buy_car"
          />

        </div>
      </div>
      <VerdictContent content={content} />
    </div>
    </div>
  );
}
