import { useState } from "react";
import SliderField from "@/components/calculators/SliderField";
import { card, green, ink, muted } from "@/components/plan/styles";
import { keepsUp } from "@/services/calculators/inflation";

const red = "text-[#b4371f] dark:text-[#f08a75]";

/** Whether money left to earn something keeps its buying power. */
export default function KeepingUp({ amount, rate, years, shares, fmt }) {
  const [earns, setEarns] = useState(4);
  const rows = [
    { name: "Cash at home", sub: "earns nothing", earns: 0 },
    { name: "Your savings", sub: `at ${earns}% a year`, earns, mine: true },
    { name: "Shares", sub: `if they returned ${shares}% a year`, earns: shares },
  ].map((r) => ({ ...r, ...keepsUp({ amount, rate, years, earns: r.earns }) }));
  const most = Math.max(amount, ...rows.map((r) => r.buys));
  const mine = rows[1];
  const gap = mine.buys - amount;
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Is your money keeping up?</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>To buy the same things later, your money has to earn at least {rate}% a year, after tax.</p>
      <div className="mt-5">
        <SliderField label="Your savings earn" value={earns} onChange={setEarns} min={0} max={15} step={0.25} suffix="%" hint="Sample value. Use the rate after tax." />
      </div>
      <p aria-live="polite" className={`mt-5 text-[15px] leading-6 ${ink}`}>
        {Math.abs(earns - rate) < 0.001 ? (
          <>It just keeps up: it buys the same as today.</>
        ) : (
          <>
            {fmt(amount)} becomes <strong>{fmt(mine.money)}</strong>, but that buys <strong className={gap < 0 ? red : green}>{gap < 0 ? `${fmt(-gap)} less` : `${fmt(gap)} more`}</strong> than it does today.
          </>
        )}
      </p>
      <ul className="mt-4 space-y-3.5">
        {rows.map((r) => (
          <li key={r.name}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[14px]">
              <span className={r.mine ? `font-semibold ${ink}` : ink}>{r.name} <span className={`text-[12.5px] font-normal ${muted}`}>{r.sub}</span></span>
              <span className={`font-mono-tech font-semibold tabular-nums ${r.buys < amount - 0.5 ? red : green}`}>{fmt(r.buys)}</span>
            </div>
            <div className="relative mt-1.5 h-2.5 rounded-full bg-[#111814]/[0.07] dark:bg-[#eef1ec]/10" aria-hidden="true">
              <div className="h-full rounded-full" style={{ width: `${(r.buys / most) * 100}%`, backgroundColor: r.buys < amount - 0.5 ? "#dc5a45" : "#1fae7c" }} />
              <span className="absolute -top-1 h-[18px] w-[2px] bg-[#111814]/60 dark:bg-[#eef1ec]/70" style={{ left: `calc(${(amount / most) * 100}% - 1px)` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className={`mt-4 text-[12.5px] leading-5 ${muted}`}>In today&apos;s prices, after {years} {years === 1 ? "year" : "years"}. The thin line is what you have now. Shares can also fall, and {shares}% is only an assumption.</p>
    </div>
  );
}
