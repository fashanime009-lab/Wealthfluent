import { card, green, ink, muted } from "@/components/plan/styles";
import { MISSED, RAISES } from "./colors";

/** What each raise is worth by the end. Tap one to miss it. */
export default function MissedRaises({ worth, skipped, onToggle, onClear, lost, fmt }) {
  const most = Math.max(1, ...worth.map((w) => w.worth));
  const [first, last] = [worth[0], worth.at(-1)];
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[22px] font-bold tracking-[-0.015em] ${ink}`}>What if you miss a raise?</h2>
      <p className={`mt-1 max-w-[74ch] text-[13.5px] leading-6 ${muted}`}>
        Tap a year to leave the SIP where it was that year, then carry on raising from there.
        {worth.length > 1 && first.worth > last.worth && ` Early raises matter most: the one in year ${first.year} adds ${fmt(first.worth)} by the end, the one in year ${last.year} adds ${fmt(last.worth)}.`}
      </p>
      <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(54px,1fr))] gap-2" role="group" aria-label="Years to miss a raise">
        {worth.map((w) => {
          const off = skipped.has(w.year);
          return (
            <button
              key={w.year}
              type="button"
              aria-pressed={off}
              aria-label={`Miss the raise in year ${w.year}, worth ${fmt(w.worth)}`}
              onClick={() => onToggle(w.year)}
              className={`flex h-[92px] flex-col items-center justify-end rounded-xl border px-2 pb-2 transition ${off ? "border-dashed border-[#111814]/35 dark:border-[#eef1ec]/35" : "border-[#111814]/10 hover:border-[#338ced] dark:border-[#eef1ec]/10 dark:hover:border-[#338ced]"}`}
            >
              <span className="w-5 rounded-t-[4px]" style={{ height: `${Math.max(3, (w.worth / most) * 52)}px`, backgroundColor: off ? MISSED : RAISES, opacity: off ? 0.5 : 1 }} />
              <span className={`mt-1.5 font-mono-tech text-[12.5px] font-semibold tabular-nums ${off ? "line-through opacity-60" : ""} ${ink}`}>{w.year}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className={`text-[14px] leading-6 ${ink}`}>
          {lost > 0 ? (
            <>
              Missing {skipped.size === 1 ? `the raise in year ${[...skipped][0]}` : `${skipped.size} raises`} leaves you with <strong>{fmt(lost)} less</strong>.
            </>
          ) : (
            "No raises missed. The taller the bar, the more that raise is worth."
          )}
        </p>
        {skipped.size > 0 && (
          <button type="button" onClick={onClear} className={`h-10 text-[13.5px] font-bold ${green}`}>
            Put them all back
          </button>
        )}
      </div>
    </div>
  );
}
