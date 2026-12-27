import { Link } from "react-router-dom";
import { Check, Plus } from "lucide-react";
import { dayName } from "@/services/tools/cashFlow";
import { KIND, TAX_COLOR } from "./kinds";

/** The picked day: what's due, ticks for what's done, and a way to add more. */
export default function DayPanel({ date, today, items, taxes, balance, full, onTick, onEdit, onAdd, fmt }) {
  return (
    <section aria-label={dayName(date)} aria-live="polite" className="rounded-2xl border border-white/10 bg-black/20 p-4 sm:p-5">
      <p className="text-[12.5px] font-semibold text-[#34d399]">{date === today ? "Today" : date < today ? "Earlier" : "Coming up"}</p>
      <h3 className="font-display text-[22px] font-bold tracking-[-0.02em] text-[#eef1ec]">{dayName(date)}</h3>
      {balance !== null && (
        <p className="mt-0.5 text-[13.5px] leading-5 text-[#eef1ec]/70">
          {balance < -0.5 ? <strong className="text-[#ff8a73]">{fmt(-balance)} short by that night</strong> : <>About <strong className="text-[#eef1ec]">{fmt(balance)}</strong> in your account that night</>}
        </p>
      )}
      <ul className="mt-4 space-y-2">
        {items.map((e) => {
          const name = e.name || "Unnamed";
          return (
            <li key={e.id} className="flex items-center gap-1 rounded-xl bg-white/[0.06] pr-3">
              <button type="button" role="checkbox" aria-checked={Boolean(e.paidOn)} aria-label={`${name}, ${e.kind === "in" ? "arrived" : "done"}`} onClick={() => onTick(e)} className="grid h-12 w-12 flex-none place-items-center">
                <span className={`grid h-6 w-6 place-items-center rounded-full border-2 transition ${e.paidOn ? "border-[#34d399] bg-[#34d399] text-[#052e22]" : "border-white/35 hover:border-[#34d399]"}`}>{e.paidOn && <Check size={14} strokeWidth={3} />}</span>
              </button>
              <button type="button" onClick={() => onEdit(e)} aria-label={`Change ${name}`} className="flex min-h-12 min-w-0 flex-1 items-center justify-between gap-3 text-left">
                <span className="min-w-0">
                  <span className={`flex items-center gap-2 text-[14.5px] font-semibold leading-5 text-[#eef1ec] ${e.paidOn ? "line-through opacity-55" : ""}`}>
                    <span className="h-2 w-2 flex-none rounded-full" style={{ backgroundColor: KIND[e.kind].color }} />
                    <span className="min-w-0 break-words">{name}</span>
                  </span>
                </span>
                <span className="font-mono-tech flex-none text-[14px] font-semibold tabular-nums text-[#eef1ec]">{e.kind === "in" ? "+" : ""}{fmt(e.amount)}</span>
              </button>
            </li>
          );
        })}
        {taxes.map((t) => (
          <li key={t.id} className="flex min-h-12 items-center gap-2 rounded-xl bg-white/[0.06] px-3.5 text-[14.5px] font-semibold text-[#eef1ec]">
            <span className="h-2 w-2 flex-none rounded-full" style={{ backgroundColor: TAX_COLOR }} />{t.name}
          </li>
        ))}
      </ul>
      {items.length + taxes.length === 0 && <p className="text-[14px] leading-6 text-[#eef1ec]/70">Nothing due. Something should be? Add it here.</p>}
      {items.some((e) => e.paidOn) && <p className="mt-2.5 text-[12.5px] leading-5 text-[#eef1ec]/60">Ticked the day you set your balance? We count it as already out of that balance.</p>}
      {!full && (
        <button type="button" onClick={onAdd} className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-full bg-[#34d399] px-5 text-[14px] font-bold text-[#052e22] transition hover:bg-[#6ee7b7]">
          <Plus size={16} strokeWidth={2.6} /> Add to this day
        </button>
      )}
    </section>
  );
}

/** What the visitor's other plans have in this month. */
export function PlanDates({ plans }) {
  if (!plans.length) return null;
  return (
    <p className="mt-3 text-[13px] leading-6 text-[#eef1ec]/75">
      Also this month:{" "}
      {plans.map((p, i) => <span key={p.id}>{i > 0 && ", "}<Link to={p.to} className="font-semibold text-[#c9c0ff] underline underline-offset-4">{p.name}</Link></span>)}
    </p>
  );
}
