import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { addMonths, monthName } from "@/services/tools/debtPlan";
import DebtTowers from "./DebtTowers";
import { debtColor } from "./debtColors";
import { inYears } from "./debtTime";

/**
 * The answer, and the visitor's debts as towers that can be moved through
 * time. `at` is the number of payments made (0 is today) and may be between
 * two whole months while the plan is playing.
 */
export default function DebtStage({ plan, debts, result, baseline, at, setAt, fmt, needed, onUseNeeded }) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef(0);
  const months = result.months;

  useEffect(() => {
    if (!playing || !months) return undefined;
    const length = Math.min(9000, Math.max(3500, months * 170));
    const from = at >= months ? 0 : at;
    const began = performance.now() - (from / months) * length;
    const step = (now) => {
      const next = Math.min(months, Math.max(0, ((now - began) / length) * months));
      setAt(next);
      if (next < months) frame.current = requestAnimationFrame(step);
      else setPlaying(false);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
    // Reads `at` only for where to start from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, months]);

  const play = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAt(at >= months ? 0 : months);
    else setPlaying((p) => !p);
  };

  const month = Math.round(at);
  const today = Object.fromEntries(debts.map((d) => [d.id, d.balance]));
  const balancesAt = (m) => (m === 0 ? today : result.schedule[m - 1].balances);
  const low = Math.floor(at);
  const high = Math.min(result.schedule.length, low + 1);
  const balances = months
    ? Object.fromEntries(debts.map((d) => [d.id, balancesAt(low)[d.id] + (balancesAt(high)[d.id] - balancesAt(low)[d.id]) * (at - low)]))
    : today;
  const owed = debts.reduce((sum, d) => sum + balancesAt(months ? month : 0)[d.id], 0);
  const when = month === 0 ? "Today" : `After the ${monthName(addMonths(plan.month, month - 1), "short")} payment`;
  const next = result.schedule[Math.min(month, result.schedule.length - 1)];

  const saved = baseline.months && months ? { months: baseline.months - months, interest: baseline.totalInterest - result.totalInterest } : null;

  return (
    <section
      aria-label="Your payoff plan"
      className="rounded-3xl bg-[radial-gradient(560px_320px_at_88%_6%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-6 shadow-[0_30px_50px_-28px_rgba(0,0,0,0.55)] sm:p-7"
    >
      <div aria-live="polite">
        {months ? (
          <>
            <p className="font-display text-[17px] font-bold text-[#eef1ec]">You&apos;ll be debt-free in</p>
            <p className="font-display mt-1 text-[40px] font-extrabold leading-none tracking-[-0.03em] text-[#34d399] sm:text-[52px]">
              {monthName(addMonths(plan.month, months - 1))}
            </p>
            <p className="mt-3 text-[14.5px] leading-6 text-[#eef1ec]/75">
              {inYears(months)} of payments, with {fmt(result.totalInterest)} of interest.{" "}
              {baseline.neverPaidOff
                ? "With only the minimum payments, it would take more than 50 years."
                : saved && (saved.months > 0 || saved.interest > 0)
                  ? `That's ${saved.months > 0 ? `${inYears(saved.months)} sooner and ` : ""}${fmt(saved.interest)} less interest than paying only the minimums.`
                  : months > 1
                    ? "Add even a little extra a month to finish sooner."
                    : "One more payment and it's done."}
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-[26px] font-extrabold leading-tight text-[#f2c14e]">These payments won&apos;t clear your debts</p>
            <p className="mt-3 text-[14.5px] leading-6 text-[#eef1ec]/75">
              You&apos;d pay {fmt(result.budget)} a month, and interest adds {fmt(result.schedule[0].interest)} in the first month. With{" "}
              <strong className="text-[#eef1ec]">{fmt(needed)} extra a month</strong>, everything clears within 10 years.
            </p>
            <button
              type="button"
              onClick={onUseNeeded}
              className="mt-4 rounded-full bg-[#34d399] px-5 py-2.5 text-[14px] font-bold text-[#0b1210] transition hover:bg-[#5be0b0]"
            >
              Try {fmt(needed)} extra
            </button>
          </>
        )}
      </div>

      <div className="mt-4">
        <DebtTowers
          debts={debts}
          balances={balances}
          target={next?.target}
          fmt={fmt}
          label={`3D towers of your debts. ${when}: ${debts.map((d) => `${d.name || "Unnamed debt"} ${fmt(balancesAt(months ? month : 0)[d.id])}`).join(", ")}.`}
        />
      </div>

      <ul
        className={`mt-4 grid gap-y-3 ${debts.length <= 3 ? "" : debts.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 gap-x-3 sm:grid-cols-3"}`}
        style={debts.length <= 3 ? { gridTemplateColumns: `repeat(${debts.length}, minmax(0, 1fr))` } : undefined}
      >
        {debts.map((d) => {
          const now = balancesAt(months ? month : 0)[d.id];
          return (
            <li key={d.id} className={`min-w-0 px-0.5 ${debts.length <= 4 ? "text-center" : ""}`}>
              <p className="truncate text-[13px] font-semibold text-[#eef1ec]/85">
                <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: debtColor(d) }} />
                {d.name || "Unnamed debt"}
              </p>
              <p className="font-mono-tech text-[15px] font-semibold tabular-nums text-[#eef1ec]">{now > 0 ? fmt(now) : "Cleared"}</p>
            </li>
          );
        })}
      </ul>

      {months && (
        <div className="mt-5 border-t border-white/10 pt-5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={play}
              aria-label={playing ? "Pause" : "Play the plan"}
              className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#34d399] text-[#0b1210] transition hover:bg-[#5be0b0]"
            >
              {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13.5px]">
                <span className="font-semibold text-[#eef1ec]">{when}</span>
                <span className="font-mono-tech tabular-nums text-[#eef1ec]/75">{owed > 0 ? `${fmt(owed)} left` : "Nothing left"}</span>
              </div>
              <input
                type="range"
                aria-label="Move through the plan"
                aria-valuetext={`${when}, ${owed > 0 ? `${fmt(owed)} left` : "nothing left"}`}
                min={0}
                max={months}
                step={1}
                value={month}
                onChange={(e) => {
                  setPlaying(false);
                  setAt(Number(e.target.value));
                }}
                style={{ "--fill": `${(at / months) * 100}%` }}
                className="debt-range pill-range mt-3 w-full"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
