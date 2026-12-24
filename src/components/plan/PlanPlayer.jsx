import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Plays a plan from today to its end, or lets it be dragged to any month.
 * `at` is the number of payments made (0 is today); while playing it falls
 * between two whole months. `when` and `status` describe the month shown.
 */
export default function PlanPlayer({ months, at, setAt, when, status }) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef(0);

  useEffect(() => {
    if (!playing) return undefined;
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

  return (
    <div className="mt-5 flex items-center gap-4 border-t border-white/10 pt-5">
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
          <span className="font-mono-tech tabular-nums text-[#eef1ec]/75">{status}</span>
        </div>
        <input
          type="range"
          aria-label="Move through the plan"
          aria-valuetext={`${when}, ${status}`}
          min={0}
          max={months}
          step={1}
          value={Math.round(at)}
          onChange={(e) => {
            setPlaying(false);
            setAt(Number(e.target.value));
          }}
          style={{ "--fill": `${(at / months) * 100}%` }}
          className="plan-range pill-range mt-3 w-full"
        />
      </div>
    </div>
  );
}
