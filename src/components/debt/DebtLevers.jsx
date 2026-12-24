import { ArrowRight } from "lucide-react";
import { inYears } from "./debtTime";
import { card, green, ink, muted, panel } from "./debtStyles";

/** Changes that would finish the plan sooner, each worked out in full. */
export default function DebtLevers({ levers, fmt }) {
  if (!levers.length) return null;
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What would get you out sooner</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>One change at a time, worked out on your plan.</p>
      <ul className="mt-4 space-y-2.5">
        {levers.map((l) => (
          <li key={l.label} className={`flex items-center gap-3 px-4 py-3.5 ${panel}`}>
            <span className="min-w-0 flex-1">
              <span className={`block text-[14px] font-semibold ${ink}`}>{l.label}</span>
              <span className={`mt-0.5 block text-[13px] leading-5 ${green}`}>
                Saves {fmt(l.interest)}
                {l.months > 0 ? `, ${inYears(l.months)} sooner` : ""}
              </span>
              {l.note && <span className={`mt-0.5 block text-[12.5px] leading-5 ${muted}`}>{l.note}</span>}
            </span>
            {l.apply && (
              <button
                type="button"
                onClick={l.apply}
                aria-label={`Try it: ${l.label}`}
                className={`inline-flex h-10 flex-none items-center gap-1 rounded-full border border-[#111814]/15 px-4 text-[13px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}
              >
                Try it <ArrowRight size={14} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
