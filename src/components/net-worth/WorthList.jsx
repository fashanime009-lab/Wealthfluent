import { Plus, X } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { card, field, green, ink, muted } from "@/components/plan/styles";
import { GROUPS, MAX_ROWS, newRow, totalsOf } from "@/services/tools/netWorthBook";
import { colorOf } from "./colors";

/** Everything owned and owed, in groups that can be added to. */
export default function WorthList({ items, onChange, symbol, locale, fmt }) {
  const totals = totalsOf(items);
  const set = (id, patch) => onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const full = items.length >= MAX_ROWS;
  return (
    <div className="space-y-4">
      {GROUPS.map((g) => {
        const rows = items.filter((i) => i.group === g.id);
        const spare = g.add.filter((name) => !rows.some((r) => r.name === name));
        const add = (name) => onChange([...items, newRow(g.id, name)]);
        return (
          <section key={g.id} aria-label={g.title} className={`p-5 sm:p-6 ${card}`}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className={`font-display flex items-center gap-2 text-[17px] font-bold ${ink}`}>
                <span className="h-2.5 w-2.5 flex-none rounded-[3px]" style={{ backgroundColor: colorOf[g.id] }} aria-hidden="true" />
                {g.title}
              </h2>
              <span className={`font-mono-tech flex-none text-[15px] font-semibold tabular-nums ${ink}`}>{fmt(totals[g.id])}</span>
            </div>
            <p className={`mt-0.5 text-[12.5px] leading-5 ${muted}`}>{g.hint}</p>
            {rows.length > 0 && (
              <ul className="mt-3 space-y-2">
                {rows.map((r) => (
                  <li key={r.id} className="grid grid-cols-[1fr_minmax(0,140px)_32px] items-center gap-2">
                    <input
                      aria-label={`Name in ${g.title}`}
                      value={r.name}
                      maxLength={40}
                      placeholder="Name it"
                      onChange={(e) => set(r.id, { name: e.target.value })}
                      className={`h-11 min-w-0 px-3 text-[14px] outline-none focus:ring-2 focus:ring-[#047857]/50 dark:focus:ring-[#34d399]/50 ${field} ${ink}`}
                    />
                    <NumberBox hideLabel label={`${r.name || "Unnamed"}, amount`} prefix={symbol} locale={locale} value={r.amount} onChange={(amount) => set(r.id, { amount })} max={1e13} />
                    <button type="button" aria-label={`Remove ${r.name || "this row"}`} onClick={() => onChange(items.filter((i) => i.id !== r.id))} className={`flex h-11 items-center justify-center rounded-lg transition hover:text-[#b42318] ${muted}`}>
                      <X size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {!full && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {[...spare, ""].map((name) => (
                  <button key={name || "other"} type="button" onClick={() => add(name)} className={`inline-flex h-9 items-center gap-1 rounded-full border border-dashed border-[#111814]/20 px-3 text-[12.5px] font-semibold transition hover:border-[#047857] dark:border-[#eef1ec]/20 dark:hover:border-[#34d399] ${green}`}>
                    <Plus size={13} aria-hidden="true" /> {name || "Something else"}
                  </button>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
