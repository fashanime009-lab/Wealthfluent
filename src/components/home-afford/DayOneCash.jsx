import { useState } from "react";
import SliderField from "@/components/calculators/SliderField";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { dayOne, minDownIndia } from "@/services/calculators/homeAffordability";

/** The savings to have before buying, not only the down payment. */
export default function DayOneCash({ inputs, india, fmt }) {
  const [costs, setCosts] = useState(india ? 7 : 4);
  const cash = dayOne(inputs, costs);
  const least = india ? minDownIndia(inputs.propertyPrice) : 0;
  const rows = [
    ["Down payment", cash.down],
    [`Taxes and fees at ${costs}%`, cash.fees],
    ["Six months of bills, kept aside", cash.cushion],
  ];
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Savings to have before you buy</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>The down payment is only part of it. Lenders don&apos;t usually cover taxes and fees.</p>
      <dl className={`mt-4 divide-y divide-[#111814]/8 px-4 dark:divide-[#eef1ec]/8 ${panel}`}>
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-3 text-[14px]">
            <dt className={muted}>{label}</dt>
            <dd className={`font-mono-tech flex-none font-semibold tabular-nums ${ink}`}>{fmt(value)}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className={`text-[14.5px] font-semibold ${ink}`}>In all</dt>
          <dd className={`font-mono-tech flex-none text-[18px] font-bold tabular-nums ${green}`}>{fmt(cash.total)}</dd>
        </div>
      </dl>
      <div className="mt-5">
        <SliderField label="Taxes and fees" value={costs} onChange={setCosts} min={0} max={15} step={0.5} suffix="%" hint="Our starting guess. It depends on where you buy." />
      </div>
      {least - cash.down >= 1 && (
        <p className={`mt-4 text-[14px] font-semibold leading-6 ${ink}`}>
          RBI rules need at least {fmt(least)} down on this price, {fmt(least - cash.down)} more than you&apos;ve entered.
        </p>
      )}
    </div>
  );
}
