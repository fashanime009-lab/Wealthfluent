import { card, ink, muted } from "@/components/plan/styles";
import { PUT_IN } from "./colors";

/** What starting later does to the monthly SIP. waits: [{ wait, needed }]. */
export default function Waiting({ waits, fmt }) {
  const most = Math.max(...waits.map((w) => w.needed));
  const [now, next] = waits;
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What if you start later?</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>
        Same goal, same date. Waiting one year makes it {fmt(next.needed - now.needed)} more every month.
      </p>
      <div className="mt-5 flex h-44 items-end gap-3" role="img" aria-label={waits.map((w) => `${w.wait === 0 ? "Starting now" : `Starting ${w.wait} years later`}: ${fmt(w.needed)} a month`).join(". ")}>
        {waits.map((w) => (
          <div key={w.wait} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
            <span className={`mb-1.5 font-mono-tech text-[12px] font-semibold tabular-nums sm:text-[13px] ${ink}`}>{fmt(w.needed)}</span>
            <span className="w-full max-w-[64px] rounded-t-[4px]" style={{ height: `${(w.needed / most) * 75}%`, backgroundColor: PUT_IN, opacity: w.wait === 0 ? 1 : 0.6 }} />
          </div>
        ))}
      </div>
      <div className={`mt-2 flex gap-3 text-center text-[12.5px] ${muted}`} aria-hidden="true">
        {waits.map((w) => (
          <span key={w.wait} className="min-w-0 flex-1">{w.wait === 0 ? "Now" : `In ${w.wait} yr${w.wait === 1 ? "" : "s"}`}</span>
        ))}
      </div>
    </div>
  );
}
