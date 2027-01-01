import { useState } from "react";
import NumberBox from "@/components/plan/NumberBox";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { costIn, ownInflation } from "@/services/calculators/inflation";

// How the sample splits the amount, and how much faster than prices in
// general each part goes up. Only a start: the page says so.
const PARTS = [
  { id: "food", name: "Food", share: 0.35, faster: 0 },
  { id: "home", name: "Rent and home", share: 0.25, faster: 0 },
  { id: "school", name: "School and college", share: 0.1, faster: 3 },
  { id: "health", name: "Medical", share: 0.1, faster: 3 },
  { id: "rest", name: "Everything else", share: 0.2, faster: 0 },
];

/** The visitor's own inflation rate, from what they spend on. */
export default function OwnPrices({ amount, rate, years, onUse, symbol, locale, fmt }) {
  // Only what was typed is kept, so the rest follows the inputs above.
  const [typed, setTyped] = useState({});
  const rows = PARTS.map((p) => ({ ...p, amount: typed[p.id]?.amount ?? Math.round(amount * p.share), rate: typed[p.id]?.rate ?? Math.min(30, rate + p.faster) }));
  const set = (id, patch) => setTyped((now) => ({ ...now, [id]: { ...now[id], ...patch } }));
  const own = ownInflation(rows, years);
  const usual = costIn({ amount: own.now, rate, years });
  const mine = Math.round(own.rate * 10) / 10;
  const gap = own.then - usual;
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[22px] font-bold tracking-[-0.015em] ${ink}`}>Your own inflation</h2>
      <p className={`mt-1 max-w-[74ch] text-[13.5px] leading-6 ${muted}`}>Nobody buys the average. If more of your money goes on things that rise fast, your prices rise faster too. These are sample figures: put in your own.</p>
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-9">
        <div>
          <div className={`grid grid-cols-[1fr_minmax(0,128px)_76px] gap-2 text-[12.5px] font-semibold ${muted}`} aria-hidden="true">
            <span>You spend on</span>
            <span>Amount</span>
            <span>Rises</span>
          </div>
          <ul className="mt-2 space-y-2">
            {rows.map((r) => (
              <li key={r.id} className="grid grid-cols-[1fr_minmax(0,128px)_76px] items-center gap-2">
                <span className={`text-[14px] leading-5 ${ink}`}>{r.name}</span>
                <NumberBox hideLabel label={`${r.name}, amount`} prefix={symbol} locale={locale} value={r.amount} onChange={(v) => set(r.id, { amount: v })} />
                <NumberBox hideLabel label={`${r.name}, yearly price rise`} suffix="%" value={r.rate} max={30} onChange={(v) => set(r.id, { rate: v })} />
              </li>
            ))}
          </ul>
          {Object.keys(typed).length > 0 && (
            <button type="button" onClick={() => setTyped({})} className={`mt-2 h-10 text-[13.5px] font-bold ${green}`}>Back to the sample</button>
          )}
        </div>
        <div className={`flex flex-col justify-center p-5 ${panel}`} aria-live="polite">
          <p className={`text-[13.5px] font-semibold ${muted}`}>Your prices rise</p>
          <p className={`font-display mt-1 text-[38px] font-extrabold leading-none tracking-[-0.03em] tabular-nums ${ink}`}>{mine}% <span className="text-[17px] font-bold tracking-normal">a year</span></p>
          <p className={`mt-3 text-[14px] leading-6 ${ink}`}>
            {own.now > 0 ? (
              mine === rate || Math.abs(gap) < own.now * 0.005 ? (
                <>That&apos;s the same as the {rate}% above.</>
              ) : (
                <>
                  Not {rate}%. In {years} {years === 1 ? "year" : "years"} your {fmt(own.now)} would cost <strong>{fmt(own.then)}</strong>, {fmt(Math.abs(gap))} {gap > 0 ? "more" : "less"} than at {rate}%.
                </>
              )
            ) : (
              "Enter what you spend to see it."
            )}
          </p>
          {own.now > 0 && mine >= 1 && mine <= 20 && mine !== rate && (
            <button
              type="button"
              onClick={() => {
                // Fixed first, or the parts that follow the rate would move with it.
                setTyped(Object.fromEntries(rows.map((r) => [r.id, { amount: r.amount, rate: r.rate }])));
                onUse(mine);
              }}
              className="mt-4 h-10 self-start rounded-full bg-[#047857] px-5 text-[13.5px] font-bold text-white transition hover:bg-[#065f46]"
            >
              Use {mine}% above
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
