import { useEffect, useState } from "react";
import { CHOICES, RIDE, rideDone, rideWith } from "@/services/tools/riskPlan";
import YearBlocks from "./YearBlocks";
import { greenButton, stage } from "./stage";

const START = RIDE.from - 1;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Real years played with the visitor's money, all in shares. It stops at the
 * falls and asks what they'd do, and says which years they were at the end.
 */
export default function CrashTest({ amount, fmt, onDone, onQuit }) {
  const [choices, setChoices] = useState([]);
  const [at, setAt] = useState(0); // years played
  const years = rideWith(amount, choices);
  const held = rideWith(amount, ["hold", "hold"]);
  const end = years.length - 1;
  const stopAt = rideDone(choices) ? end : RIDE.stops[choices.length] - START;
  const waiting = at >= stopAt;
  const finished = waiting && rideDone(choices);

  useEffect(() => {
    if (at >= stopAt) return undefined;
    if (reduced()) {
      const jump = setTimeout(() => setAt(stopAt), 0);
      return () => clearTimeout(jump);
    }
    let frame;
    const from = at;
    const began = performance.now();
    const step = (now) => {
      const next = Math.min(stopAt, from + (now - began) / 750);
      setAt(next);
      if (next < stopAt) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // Runs from one stop to the next; `at` is only where it starts from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopAt]);

  const now = years[Math.min(end, Math.round(at))];
  const top = Math.max(...years.slice(0, Math.round(at) + 1).map((y) => y.value));
  const last = years[end];
  const change = last.value - last.paid;
  const heldEnd = held[end].value;
  // Scaled to the largest it can reach whatever is chosen, so nothing jumps.
  const most = Math.max(...rideWith(amount, ["buy", "buy"]).map((y) => y.value));

  return (
    <section aria-label="Crash test" className={stage}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-display text-[17px] font-bold text-[#eef1ec]">{finished ? "This really happened" : "Crash test: all in shares"}</p>
        {!finished && (
          <button type="button" onClick={onQuit} className="text-[13px] font-semibold text-[#eef1ec]/65 hover:text-[#eef1ec]">
            Stop
          </button>
        )}
      </div>
      <p className={`font-display mt-1 text-[40px] font-extrabold leading-none tracking-[-0.03em] sm:text-[52px] ${now.value < now.paid ? "text-[#f2c14e]" : "text-[#34d399]"}`}>{fmt(now.value)}</p>

      <div aria-live="polite" className="mt-3 min-h-[72px]">
        {finished ? (
          <p className="text-[14.5px] leading-6 text-[#eef1ec]/80">
            These were US shares from {RIDE.from} to {RIDE.to}: the dot-com crash. You put in {fmt(last.paid)} and ended {change < 0 ? "down" : "up"} {fmt(Math.abs(change))}.{" "}
            {choices.some((c) => c === "sell" || c === "half")
              ? `Doing nothing would have ended at ${fmt(heldEnd)}. Selling felt safe, but missed the recovery.`
              : "Staying in paid off this time, but it took seven years to pass the old high. Nothing promises it will next time."}
          </p>
        ) : waiting ? (
          <p className="text-[14.5px] leading-6 text-[#eef1ec]/80">
            {choices.length === 0
              ? `Two bad years in a row. You had ${fmt(top)} at the top, so ${fmt(top - now.value)} is gone. The news says it could get worse.`
              : `It did get worse. A third bad year, and you're ${fmt(top - now.value)} below the top. Nobody can say when it ends.`}{" "}
            <strong className="text-[#eef1ec]">What do you do?</strong>
          </p>
        ) : (
          <p className="text-[14.5px] leading-6 text-[#eef1ec]/80">{at < 2.5 ? `You put in ${fmt(amount)}. Watch what the years do to it.` : "The market turns…"}</p>
        )}
      </div>

      {waiting && !finished && (
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {CHOICES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setChoices([...choices, c.key])}
              className="min-h-12 rounded-xl border border-white/20 bg-white/[0.07] px-3 py-2 text-[14px] font-bold text-[#eef1ec] transition hover:border-[#34d399] hover:bg-white/15"
            >
              {c.key === "buy" ? `Buy ${fmt(amount * 0.2)} more` : c.label}
            </button>
          ))}
        </div>
      )}
      {finished && (
        <button type="button" onClick={() => onDone(choices)} className={`mt-3 ${greenButton}`}>
          See my limit
        </button>
      )}

      <div className="mt-5">
        <YearBlocks
          years={years.map((y, i) => ({
            ...y,
            label: finished ? (i === 0 ? "Start" : `’${String(y.year).slice(2)}`) : i === 0 ? "Start" : `Yr ${i}`,
            parts: [
              { color: 0, value: y.shares },
              { color: 3, value: y.cash },
            ],
          }))}
          at={at}
          start={amount}
          most={most}
          label={`Your money after ${Math.round(at)} years: ${fmt(now.value)}.`}
        />
        <p className="mt-2 text-center text-[12px] leading-5 text-[#eef1ec]/55">
          The dashed line is what you started with.{now.cash > 0 ? " Purple is money you took out of shares." : ""}
        </p>
      </div>
    </section>
  );
}
