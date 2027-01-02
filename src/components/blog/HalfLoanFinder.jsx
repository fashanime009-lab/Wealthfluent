import { useId, useState } from "react";
import SliderField from "@/components/calculators/SliderField";
import { Headline, Pills, Strong } from "@/components/plan/StageParts";
import { card, ink, muted, stage } from "@/components/plan/styles";
import { inYears, payDown } from "@/services/calculators/halfLoan";

const PLANS = [
  { id: "plain", label: "Just the EMI", extra: {} },
  { id: "yearly", label: "One extra EMI a year", extra: { yearlyEmis: 1 } },
  { id: "more", label: "10% more every month", extra: { more: 0.1 } },
];

const percent = (share) => `${Math.round(share * 100)}%`;

function Bar({ label, share, color }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[13.5px] text-[#eef1ec]/80">
        <span>{label}</span>
        <span className="font-mono-tech font-semibold tabular-nums text-[#eef1ec]">{percent(share)}</span>
      </div>
      <div className="relative mt-1.5 h-4 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none" style={{ width: percent(share), backgroundColor: color }} />
        <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-white/50" />
      </div>
    </div>
  );
}

// The tool inside "When is half your home loan paid off?". No loan amount is
// asked for because the answer doesn't depend on it.
export default function HalfLoanFinder() {
  const title = useId();
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const [paidYears, setPaidYears] = useState(10);
  const [planId, setPlanId] = useState("plain");

  const plan = PLANS.find((p) => p.id === planId);
  const plain = payDown({ rate, years });
  const chosen = payDown({ rate, years, ...plan.extra });
  const paid = Math.min(paidYears, years);
  const left = chosen.left[paid * 12] ?? 0;
  const sooner = plain.half - chosen.half;

  return (
    <section aria-labelledby={title} className={`${card} overflow-hidden`}>
      <div className="p-5 sm:p-7">
        <h2 id={title} className={`font-display text-[21px] font-extrabold ${ink}`}>
          Find your own halfway point
        </h2>
        <p className={`mt-1.5 text-[14px] leading-6 ${muted}`}>
          You don’t need your loan amount. The answer is the same for a small loan and a huge one.
        </p>
        <div className="mt-6 grid gap-7 sm:grid-cols-2">
          <SliderField label="Interest rate" value={rate} onChange={setRate} min={1} max={18} step={0.1} suffix="%" />
          <SliderField label="Loan length" value={years} onChange={setYears} min={5} max={30} suffix=" years" />
        </div>
      </div>
      <div className={`${stage} !rounded-none p-5 sm:p-7`}>
        <Pills label="How you pay" options={PLANS} value={planId} onChange={setPlanId} className="mb-6" />
        <Headline title="Half your loan is gone after" value={inYears(chosen.half)}>
          {sooner > 0 ? (
            <>
              That’s <Strong>{inYears(sooner)} sooner</Strong> than paying just the EMI, and the whole loan ends{" "}
              <Strong>{inYears(plain.months - chosen.months)} early</Strong>.
            </>
          ) : (
            <>
              That’s <Strong>{percent(chosen.half / (years * 12))} of the way</Strong> through a {years}-year loan, not 50%.
            </>
          )}
        </Headline>
        <div className="mt-7 space-y-4">
          <Bar label={`Time gone after ${inYears(paid * 12)}`} share={paid / years} color="#f0bb3a" />
          <Bar label="Loan repaid by then" share={1 - left} color="#34d399" />
        </div>
        <label className="mt-5 block text-[13.5px] text-[#eef1ec]/80">
          Move to the year you’re in
          <input
            type="range"
            min={0}
            max={years}
            value={paid}
            onChange={(e) => setPaidYears(Number(e.target.value))}
            aria-valuetext={`${paid} years paid`}
            style={{ "--fill": `${(paid / years) * 100}%` }}
            className="pill-range mt-3 w-full"
          />
        </label>
      </div>
    </section>
  );
}
