import { planColor } from "@/components/plan/colors";
import { card, green, ink, muted } from "@/components/plan/styles";
import { inYears } from "@/components/plan/time";
import { goalName } from "@/services/tools/goalPlan";
import { addMonths, monthName } from "@/services/tools/months";

/**
 * When each goal is ready against when it's wanted, on one line of time.
 * Shares its month with the jars, so pointing here moves them.
 */
export default function GoalDates({ plan, goals, result, at, setAt }) {
  const span = Math.max(result.months, ...goals.map((g) => g.due), 1);
  const x = (m) => `${(Math.min(span, Math.max(0, m)) / span) * 100}%`;
  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(result.months, Math.round(((e.clientX - box.left) / box.width) * span))));
  };

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Your dates</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>
        Each bar ends when the goal is ready. The line across it is the date you want it by. Point at any month and the jars move with it.
      </p>
      <ul className="mt-5 space-y-5">
        {goals.map((g) => {
          const ready = result.reached[g.id];
          const late = ready > Math.max(0, g.due);
          return (
            <li key={g.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-[13.5px]">
                <span className={`font-semibold ${ink}`}>{goalName(g)}</span>
                <span className={muted}>
                  {ready === 0 ? "Ready now" : `Ready ${monthName(addMonths(plan.month, ready - 1), "short")}`} · wanted {monthName(addMonths(plan.month, g.due - 1), "short")} ·{" "}
                  <strong className={late ? "text-[#92580a] dark:text-[#f2c14e]" : green}>{late ? `${inYears(ready - Math.max(0, g.due))} late` : "on time"}</strong>
                </span>
              </div>
              {/* The slider under the jars is the keyboard and screen reader control */}
              <div aria-hidden="true" onPointerMove={pick} onPointerDown={pick} style={{ touchAction: "pan-y" }} className="relative mt-1 h-9 cursor-crosshair">
                <span className="absolute inset-x-0 top-[13px] h-2.5 rounded-full bg-[#111814]/[0.07] dark:bg-[#eef1ec]/10" />
                <span className="absolute left-0 top-[13px] h-2.5 rounded-full transition-[width] duration-300" style={{ width: x(ready), minWidth: 6, backgroundColor: planColor(g) }} />
                <span className="absolute top-1 h-7 w-[3px] -translate-x-1/2 rounded-full bg-[#111814] ring-2 ring-[#ffffff] dark:bg-[#eef1ec] dark:ring-[#0f1714]" style={{ left: x(g.due) }} />
                <span className="absolute inset-y-0 border-l border-dashed border-[#111814]/35 dark:border-[#eef1ec]/35" style={{ left: x(at) }} />
              </div>
            </li>
          );
        })}
      </ul>
      <div className={`mt-2 flex justify-between font-mono-tech text-[12px] ${muted}`} aria-hidden="true">
        <span>Today</span>
        <span>{monthName(addMonths(plan.month, span - 1), "short")}</span>
      </div>
    </div>
  );
}
