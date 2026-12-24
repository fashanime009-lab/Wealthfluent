import { useEffect, useRef, useState } from "react";
import { CalendarPlus, Download, X } from "lucide-react";
import { download } from "@/components/plan/download";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { computeFinancialHealth } from "@/engine/financialProfile";
import { CHECK_EVERY, checkupCalendar, checkupsCsv } from "@/services/tools/healthPlan";
import { addMonths, monthName, monthsBetween } from "@/services/tools/months";

const H = 190;
const PAD = 16;
const button = `inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`;

function Line({ points, chosen, setChosen }) {
  // Drawn at its real width, so it stays the same height on any screen.
  const svg = useRef(null);
  const [W, setW] = useState(520);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setW(Math.max(220, Math.round(entry.contentRect.width))));
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, []);
  const span = monthsBetween(points[0].month, points[points.length - 1].month);
  const x = (p) => PAD + (monthsBetween(points[0].month, p.month) / span) * (W - PAD * 2);
  const y = (score) => H - PAD - (score / 100) * (H - PAD * 2);
  const pick = (e) => {
    const at = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setChosen(points.reduce((best, p) => (Math.abs(x(p) - at) < Math.abs(x(best) - at) ? p : best)).month);
  };
  return (
    // The list below holds the same scores for keyboards and screen readers.
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" onPointerMove={pick} onPointerDown={pick} style={{ touchAction: "pan-y" }} className="h-[190px] w-full rounded-xl bg-[#f6f7f3] dark:bg-[#0b1210]">
      {[60, 80].map((v) => (
        <g key={v}>
          <line x1={PAD} x2={W - PAD} y1={y(v)} y2={y(v)} strokeDasharray="3 5" className="stroke-[#111814]/20 dark:stroke-[#eef1ec]/20" />
          <text x={PAD} y={y(v) - 5} fontSize="11.5" className="fill-[#111814]/60 dark:fill-[#eef1ec]/60">{v === 60 ? "Good, 60" : "Excellent, 80"}</text>
        </g>
      ))}
      <polyline points={points.map((p) => `${x(p)},${y(p.score)}`).join(" ")} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="stroke-[#047857] dark:stroke-[#34d399]" />
      {points.map((p) => (
        <circle key={p.month} cx={x(p)} cy={y(p.score)} r={p.month === chosen ? 7 : 5} strokeWidth="2.5" className="fill-[#047857] stroke-[#f6f7f3] dark:fill-[#34d399] dark:stroke-[#0b1210]" />
      ))}
    </svg>
  );
}

/** Every saved checkup: how the score has moved, and when to come back. */
export default function HealthHistory({ checkups, now, fmt, onRemove }) {
  const [picked, setPicked] = useState(null);
  const [removing, setRemoving] = useState(null);
  const points = checkups.map((c) => ({ ...c, ...computeFinancialHealth(c) }));
  const last = points[points.length - 1];

  if (!last) {
    return (
      <div className={`p-5 sm:p-7 ${card}`}>
        <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Your score over time</h2>
        <p className={`mt-2 max-w-[62ch] text-[14.5px] leading-6 ${muted}`}>
          Save a checkup with your own numbers and it&apos;s kept here. Come back every {CHECK_EVERY} months, and you&apos;ll see which parts moved.
        </p>
      </div>
    );
  }

  const chosen = points.find((p) => p.month === picked) ?? last;
  const due = addMonths(last.month, CHECK_EVERY);
  const isDue = monthsBetween(now, due) <= 0;

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
        <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Your score over time</h2>
        <p className={`text-[13.5px] ${isDue ? `font-semibold ${green}` : muted}`}>{isDue ? "Time for your next checkup" : `Next checkup: ${monthName(due)}`}</p>
      </div>

      <div className={`mt-4 grid items-start gap-5 ${points.length > 1 ? "lg:grid-cols-[1.3fr_1fr]" : ""}`}>
        {points.length > 1 && (
          <div>
            <p className={`mb-2 text-[13.5px] ${muted}`} aria-hidden="true">
              <strong className={ink}>{monthName(chosen.month)}</strong> · score <span className={`font-mono-tech font-semibold ${ink}`}>{chosen.score}</span> · net worth{" "}
              <span className={`font-mono-tech font-semibold ${ink}`}>{fmt(chosen.netWorth)}</span>
            </p>
            <Line points={points} chosen={chosen.month} setChosen={setPicked} />
            <div className={`mt-1.5 flex justify-between font-mono-tech text-[12px] ${muted}`} aria-hidden="true">
              <span>{monthName(points[0].month, "short")}</span>
              <span>{monthName(last.month, "short")}</span>
            </div>
          </div>
        )}
        <ul className="max-h-[260px] space-y-2 overflow-y-auto">
          {[...points].reverse().map((p, i, list) => {
            const moved = list[i + 1] ? p.score - list[i + 1].score : null;
            return (
              <li key={p.month} className={`flex min-h-12 items-center gap-3 py-1.5 pl-4 pr-1.5 ${panel}`}>
                <span className={`min-w-0 flex-1 text-[14px] font-semibold ${ink}`}>{monthName(p.month)}</span>
                {removing === p.month ? (
                  <>
                    <button type="button" onClick={() => setRemoving(null)} className={`h-10 px-2 text-[13px] font-semibold ${muted}`}>Keep</button>
                    <button
                      type="button"
                      onClick={() => {
                        setRemoving(null);
                        onRemove(p.month);
                      }}
                      className="h-9 rounded-full bg-[#b42318] px-4 text-[13px] font-bold text-white"
                    >
                      Delete
                    </button>
                  </>
                ) : (
                  <>
                    {moved !== null && moved !== 0 && (
                      <span className={`text-[12.5px] font-semibold ${moved > 0 ? green : "text-[#92580a] dark:text-[#f2c14e]"}`}>
                        {moved > 0 ? "+" : "−"}
                        {Math.abs(moved)}
                      </span>
                    )}
                    <span className={`font-mono-tech text-[15px] font-semibold tabular-nums ${ink}`}>{p.score}</span>
                    <button type="button" onClick={() => setRemoving(p.month)} aria-label={`Delete the ${monthName(p.month)} checkup`} className={`flex h-10 w-10 items-center justify-center rounded-full ${muted}`}>
                      <X size={15} />
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" onClick={() => download("financial-checkup.ics", checkupCalendar(now), "text/calendar")} className={button}>
          <CalendarPlus size={15} /> Remind me every {CHECK_EVERY} months
        </button>
        <button type="button" onClick={() => download("financial-checkups.csv", checkupsCsv(checkups), "text/csv")} className={button}>
          <Download size={15} /> Download as a spreadsheet
        </button>
      </div>
    </div>
  );
}
