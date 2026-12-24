import { useEffect, useRef, useState } from "react";
import { owedOn } from "@/services/tools/debtPlan";
import { addMonths, monthName } from "@/services/tools/months";
import { card, ink, muted } from "@/components/plan/styles";

const H = 250;
const PAD = 14;

/**
 * What's owed over time: the plan against paying only the minimums. Shares
 * its month with the towers, so pointing at the chart moves them too.
 */
export default function DebtCurve({ plan, result, baseline, at, setAt, fmt }) {
  // Drawn at its real width, so it stays the same height on any screen.
  const svg = useRef(null);
  const [W, setW] = useState(620);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setW(Math.max(240, Math.round(entry.contentRect.width))));
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, []);

  const start = owedOn(plan.debts);
  const line = (r, last) => [start, ...r.schedule.map((s) => s.owed)].slice(0, last + 1);
  // Long enough to show the other line, but never so long the plan is squashed.
  const last = Math.min(Math.max(result.months, baseline.schedule.length), result.months * 4);
  const mine = line(result, last);
  const other = line(baseline, last);
  const same = baseline.months === result.months && baseline.totalInterest === result.totalInterest;
  const most = Math.max(...mine, ...other, 1) * 1.05;
  const x = (i) => PAD + (i / last) * (W - PAD * 2);
  const y = (v) => H - PAD - (v / most) * (H - PAD * 2);
  const path = (values) => values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const month = Math.min(last, Math.round(at));
  const when = month === 0 ? "Today" : monthName(addMonths(plan.month, month - 1), "short");
  const mineNow = mine[month] ?? 0;
  const otherNow = other[month] ?? 0;

  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round((((e.clientX - box.left) / box.width) * W - PAD) / ((W - PAD * 2) / last));
    setAt(Math.max(0, Math.min(result.months, i)));
  };

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What you&apos;ll owe</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>Point at any month and the towers move with it.</p>
      <div className="mt-4 grid gap-x-5 gap-y-2 min-[420px]:grid-cols-[84px_1fr_1fr]">
        <p className={`font-mono-tech text-[14px] font-semibold ${ink}`}>{when}</p>
        <p className={`text-[13px] ${muted}`}>
          <span className="mr-1.5 inline-block h-[3px] w-4 rounded-full bg-[#047857] align-middle dark:bg-[#34d399]" />
          Your plan
          <span className={`block font-mono-tech text-[14.5px] font-semibold tabular-nums ${ink}`}>{fmt(mineNow)}</span>
        </p>
        {!same && (
          <p className={`text-[13px] ${muted}`}>
            <span className="mr-1.5 inline-block w-4 border-t-[3px] border-dotted border-[#b7791f] align-middle dark:border-[#f2c14e]" />
            Only the minimums
            <span className={`block font-mono-tech text-[14.5px] font-semibold tabular-nums ${ink}`}>{fmt(otherNow)}</span>
          </p>
        )}
      </div>
      {/* The slider above the towers is the keyboard and screen reader control */}
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        aria-hidden="true"
        onPointerMove={pick}
        onPointerDown={pick}
        style={{ touchAction: "pan-y" }}
        className="mt-4 h-[250px] w-full cursor-crosshair rounded-xl bg-[#f6f7f3] dark:bg-[#0b1210]"
      >
        <line x1={PAD} x2={W - PAD} y1={y(0)} y2={y(0)} className="stroke-[#111814]/20 dark:stroke-[#eef1ec]/20" />
        <polygon points={`${x(0)},${y(0)} ${path(mine)} ${x(mine.length - 1)},${y(0)}`} className="fill-[#047857]/10 dark:fill-[#34d399]/10" />
        {!same && <polyline points={path(other)} fill="none" strokeWidth="2.5" strokeDasharray="1 6" strokeLinecap="round" className="stroke-[#b7791f] dark:stroke-[#f2c14e]" />}
        <polyline points={path(mine)} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-[#047857] dark:stroke-[#34d399]" />
        <line x1={x(month)} x2={x(month)} y1={PAD} y2={H - PAD} strokeDasharray="4 4" className="stroke-[#111814]/30 dark:stroke-[#eef1ec]/30" />
        {!same && <circle cx={x(month)} cy={y(otherNow)} r="5" strokeWidth="2.5" className="fill-[#b7791f] stroke-[#ffffff] dark:fill-[#f2c14e] dark:stroke-[#0b1210]" />}
        <circle cx={x(month)} cy={y(mineNow)} r="5" strokeWidth="2.5" className="fill-[#047857] stroke-[#ffffff] dark:fill-[#34d399] dark:stroke-[#0b1210]" />
      </svg>
      <div className={`mt-1.5 flex justify-between font-mono-tech text-[12px] ${muted}`} aria-hidden="true">
        <span>Today</span>
        <span>{monthName(addMonths(plan.month, last - 1), "short")}</span>
      </div>
    </div>
  );
}
