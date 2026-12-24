import { useState } from "react";
import NumberBox from "@/components/plan/NumberBox";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { inYears } from "@/components/plan/time";
import { repay } from "@/services/calculators/loan";

/** This loan against another lender's rate and fee, over the same years. */
export default function OfferCheck({ loan, rate, years, fmt, symbol }) {
  const [fee, setFee] = useState(null);
  const [other, setOther] = useState({ rate: null, fee: null });
  // Until they're typed in: the common choice of a lower rate for a bigger fee.
  const step = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, loan))) - 3));
  const mine = { rate, fee: fee ?? 0 };
  const theirs = { rate: other.rate ?? Math.max(0.1, Math.round((rate - 0.25) * 100) / 100), fee: other.fee ?? Math.round((loan * 0.01) / step) * step };

  const a = repay({ loan, rate: mine.rate, years });
  const b = repay({ loan, rate: theirs.rate, years });
  const gap = a.interest + mine.fee - (b.interest + theirs.fee);
  const cheaper = gap >= 1 ? "The other offer" : gap <= -1 ? "This loan" : null;
  // Where a lower EMI has to earn back a higher fee first.
  const better = gap >= 1 ? { emi: b.emi, fee: theirs.fee, than: a.emi, thanFee: mine.fee } : { emi: a.emi, fee: mine.fee, than: b.emi, thanFee: theirs.fee };
  const back = better.fee > better.thanFee && better.than > better.emi ? Math.ceil((better.fee - better.thanFee) / (better.than - better.emi)) : 0;

  const column = (title, data, plan, fields) => (
    <div className={`p-4 sm:p-5 ${panel}`}>
      <p className={`text-[15px] font-semibold ${ink}`}>{title}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">{fields}</div>
      <dl className={`mt-4 space-y-1.5 text-[13.5px] ${muted}`}>
        {[
          ["EMI", plan.emi],
          ["Interest and fee", plan.interest + data.fee],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt>{k}</dt>
            <dd className={`font-mono-tech font-semibold tabular-nums ${ink}`}>{fmt(v)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Got another offer?</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>A lower rate can still cost more once the fee is added. Same loan, same years.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {column("This loan", mine, a, [
          <div key="rate">
            <span className={`text-[13px] font-semibold ${ink}`}>Rate</span>
            <p className={`mt-1.5 flex h-11 items-center font-mono-tech text-[15px] font-semibold ${ink}`}>{rate}%</p>
          </div>,
          <NumberBox key="fee" label="Fee" prefix={symbol} value={mine.fee} onChange={setFee} />,
        ])}
        {column("The other offer", theirs, b, [
          <NumberBox key="rate" label="Rate" suffix="%" value={theirs.rate} onChange={(v) => setOther((o) => ({ ...o, rate: v }))} max={50} />,
          <NumberBox key="fee" label="Fee" prefix={symbol} value={theirs.fee} onChange={(v) => setOther((o) => ({ ...o, fee: v }))} />,
        ])}
      </div>
      <p className={`mt-4 text-[15px] font-semibold leading-6 ${ink}`} aria-live="polite">
        {cheaper ? (
          <>
            {cheaper} costs <span className={green}>{fmt(Math.abs(gap))} less</span> over {years} {years === 1 ? "year" : "years"}.
          </>
        ) : (
          "They cost the same."
        )}
        {back > 0 && back < years * 12 && ` Its bigger fee takes ${inYears(back)} to earn back, so it only pays if you keep the loan that long.`}
      </p>
    </div>
  );
}
