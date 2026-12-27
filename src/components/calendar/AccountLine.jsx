import { useState } from "react";
import { card, ink, muted } from "@/components/plan/styles";
import { dayName } from "@/services/tools/cashFlow";
import { monthName } from "@/services/tools/months";

const W = 1000;
const H = 220;

/** The account for the next year, with a slider that reads any day. */
export default function AccountLine({ look, fmt, onOpen }) {
  const { days, lowest, short } = look;
  const tight = short ?? lowest;
  const [at, setAt] = useState(() => days.findIndex((d) => d.date === tight.date));
  const i = Math.min(at, days.length - 1);
  const top = Math.max(1, ...days.map((d) => d.balance));
  const low = Math.min(0, lowest.balance);
  const y = (v) => 12 + ((top - v) / (top - low)) * (H - 24);
  const x = (n) => (n / (days.length - 1)) * W;
  const line = days.map((d, n) => (n ? `H${x(n).toFixed(1)}V${y(d.balance).toFixed(1)}` : `M0,${y(d.balance).toFixed(1)}`)).join("");
  const day = days[i];
  const big = day.items.filter((e) => e.net !== 0).sort((a, b) => Math.abs(b.net) - Math.abs(a.net))[0];
  return (
    <section className={`mt-6 p-5 sm:p-7 ${card}`} aria-labelledby="line-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div>
          <h2 id="line-title" className={`font-display text-[22px] font-bold tracking-[-0.02em] ${ink}`}>Your account, day by day</h2>
          <p className={`mt-1 max-w-[52ch] text-[14px] leading-6 ${muted}`}>If you pay every bill on its day and keep what&apos;s left over. Slide to any date.</p>
        </div>
        <button type="button" onClick={() => onOpen(day.date)} className="text-right" aria-label={`Open ${dayName(day.date)} on the calendar`}>
          <span className={`block text-[13px] font-semibold ${muted}`}>{dayName(day.date, { day: "numeric", month: "long", year: "numeric" })}</span>
          <span className={`font-display block text-[28px] font-extrabold leading-8 tabular-nums tracking-[-0.02em] ${day.balance < -0.5 ? "text-[#b42318] dark:text-[#f3877c]" : ink}`}>{day.balance < -0.5 ? `${fmt(-day.balance)} short` : fmt(day.balance)}</span>
          <span className={`block text-[13px] ${muted}`}>{big ? `${big.name || "Unnamed"} ${big.kind === "in" ? "arrives" : "goes out"}` : "Nothing big that day"}</span>
        </button>
      </div>
      <div className="relative mt-5">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-[170px] w-full sm:h-[210px]" aria-hidden="true">
          <path d={`${line}V${y(0)}H0Z`} fill="#34d399" opacity="0.16" />
          <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="#b42318" strokeWidth="1.5" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" opacity="0.7" />
          <path d={line} fill="none" stroke="#059669" strokeWidth="2.25" vectorEffect="non-scaling-stroke" />
          <line x1={x(i)} x2={x(i)} y1="0" y2={H} className="stroke-[#111814] dark:stroke-[#eef1ec]" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-[#047857] shadow dark:border-[#0f1714] dark:bg-[#34d399]" style={{ left: `${x(i) / 10}%`, top: `${(y(day.balance) / H) * 100}%` }} />
      </div>
      <input type="range" min={0} max={days.length - 1} value={i} onChange={(e) => setAt(Number(e.target.value))} aria-label="Pick a day" aria-valuetext={`${dayName(day.date)}, ${fmt(day.balance)}`} className="mt-3 block h-8 w-full cursor-pointer accent-[#047857]" />
      <div className={`flex justify-between text-[12.5px] font-semibold ${muted}`}><span>Today</span><span>{monthName(days[Math.floor(days.length / 2)].date.slice(0, 7), "short")}</span><span>{monthName(days.at(-1).date.slice(0, 7), "short")}</span></div>
    </section>
  );
}
