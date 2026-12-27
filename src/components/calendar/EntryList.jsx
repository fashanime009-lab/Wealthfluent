import { ChevronRight, Plus } from "lucide-react";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { monthName } from "@/services/tools/months";
import { KIND, oftenName } from "./kinds";

const when = (e) => {
  if (e.every !== 1 && !e.month) return "Which month?";
  if (e.every === 1) return e.day ? `Day ${e.day}, every month` : "Through the month";
  const month = monthName(e.month, e.every === 0 ? "short" : "long");
  return `${e.day ? `${e.day} ` : ""}${e.every === 12 ? `${month.split(" ")[0]}, every year` : e.every === 0 ? month : `${month.split(" ")[0]}, then ${oftenName(e.every)}`}`;
};

/** Everything on the calendar in one short list. Pressing one opens it. */
export default function EntryList({ entries, full, onEdit, onAdd, fmt }) {
  const sorted = [...entries].sort((a, b) => (a.kind === "in" ? 0 : 1) - (b.kind === "in" ? 0 : 1) || a.every - b.every || (a.day || 99) - (b.day || 99));
  return (
    <section id="entries" className={`mt-6 scroll-mt-28 p-5 sm:p-7 ${card}`} aria-labelledby="list-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="list-title" className={`font-display text-[22px] font-bold tracking-[-0.02em] ${ink}`}>Everything on your calendar</h2>
        {!full && <button type="button" onClick={onAdd} className={`inline-flex h-11 flex-none items-center gap-1.5 rounded-full bg-[#047857]/10 px-4 text-[14px] font-bold transition hover:bg-[#047857]/18 dark:bg-[#34d399]/12 ${green}`}><Plus size={16} /> Add</button>}
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
        {sorted.map((e) => {
          const ask = e.every !== 1 && !e.month;
          return (
            <li key={e.id}>
              <button type="button" onClick={() => onEdit(e)} aria-label={`Change ${e.name || "Unnamed"}`} className={`flex w-full items-center gap-3 px-3.5 py-3 text-left transition hover:ring-1 hover:ring-[#047857]/40 dark:hover:ring-[#34d399]/40 ${panel} ${ask ? "ring-1 ring-[#b45309] dark:ring-[#f2c14e]" : ""}`}>
                <span className="h-9 w-1.5 flex-none rounded-full" style={{ backgroundColor: KIND[e.kind].color }} />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-[14.5px] font-semibold ${ink}`}>{e.name || "Unnamed"}</span>
                  <span className={`block truncate text-[12.5px] ${ask ? "font-semibold text-[#b45309] dark:text-[#f2c14e]" : muted}`}>{when(e)}</span>
                </span>
                <span className={`font-mono-tech flex-none text-[14px] font-semibold tabular-nums ${ink}`}>{fmt(e.amount)}</span>
                <ChevronRight size={15} className={`flex-none ${muted}`} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      {entries.length === 0 && <p className={`mt-3 text-[14px] leading-6 ${muted}`}>Nothing yet. Tap a day on the calendar, or press Add.</p>}
    </section>
  );
}
