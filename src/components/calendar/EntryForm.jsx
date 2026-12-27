import { useState } from "react";
import NumberBox from "@/components/plan/NumberBox";
import { field, green, ink, muted } from "@/components/plan/styles";
import { KINDS, fallsIn } from "@/services/tools/moneyCalendar";
import { addMonths, monthName } from "@/services/tools/months";
import { HOW_OFTEN, KIND } from "./kinds";

const pill = (on) => `min-h-10 rounded-full px-4 py-1.5 text-[13.5px] font-semibold transition ${on ? "bg-[#047857] text-white" : `bg-[#111814]/6 hover:bg-[#111814]/12 dark:bg-[#eef1ec]/10 dark:hover:bg-[#eef1ec]/18 ${ink}`}`;
const select = `h-12 w-full min-w-0 px-3 text-[14.5px] font-semibold ${field} ${ink}`;

/** Which day, and which month if it isn't monthly. */
export function WhenPick({ entry, now, name, onChange }) {
  const months = Array.from({ length: entry.every || 12 }, (_, i) => addMonths(now, i));
  const month = entry.month ? (months.find((m) => fallsIn(entry, m)) ?? entry.month) : "";
  return (
    <div className="grid grid-cols-2 gap-2">
      <select aria-label={`${name}, which day`} value={entry.day} onChange={(e) => onChange({ day: Number(e.target.value) })} className={`${select} ${entry.every === 1 ? "col-span-2" : ""}`}>
        <option value={0}>No fixed day</option>
        {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>Day {i + 1}{i > 27 ? ", or the last" : ""}</option>)}
      </select>
      {entry.every !== 1 && (
        <select aria-label={`${name}, which month`} value={month} onChange={(e) => onChange({ month: e.target.value })} className={`${select} ${month ? "" : "border-[#b45309]! dark:border-[#f2c14e]!"}`}>
          {!month && <option value="" disabled>Which month?</option>}
          {month && !months.includes(month) && <option value={month}>{monthName(month, "short")}, passed</option>}
          {months.map((m) => <option key={m} value={m}>{monthName(m, "short")}</option>)}
        </select>
      )}
    </div>
  );
}

/** Adds or changes one thing on the calendar. Lives in the slide-in panel. */
export default function EntryForm({ start, isNew, now, symbol, onSave, onRemove }) {
  const [entry, setEntry] = useState(start);
  const set = (patch) => setEntry((e) => ({ ...e, ...patch }));
  const ready = entry.amount > 0 && (entry.every === 1 || entry.month);
  return (
    <form
      className="mt-5 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) onSave({ ...entry, name: entry.name.trim() });
      }}
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="What is it?">
        {[...KINDS].sort((a) => (a === "out" ? -1 : 0)).map((k) => <button key={k} type="button" aria-pressed={entry.kind === k} onClick={() => set({ kind: k })} className={pill(entry.kind === k)}>{KIND[k].name}</button>)}
      </div>
      <div>
        <label htmlFor="entry-name" className={`text-[13px] font-semibold ${ink}`}>Name</label>
        <input id="entry-name" value={entry.name} maxLength={40} autoComplete="off" placeholder="Rent, insurance, school fees" onChange={(e) => set({ name: e.target.value })} className={`mt-1.5 h-12 w-full px-3 text-[15px] font-semibold outline-none focus:ring-2 focus:ring-[#047857]/50 placeholder:font-normal placeholder:opacity-50 dark:focus:ring-[#34d399]/50 ${field} ${ink}`} />
        {isNew && entry.name === "" && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {KIND[entry.kind].add.map((n) => <button key={n} type="button" onClick={() => set({ name: n })} className={`min-h-9 rounded-full border border-[#111814]/12 px-3 text-[13px] font-semibold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}>{n}</button>)}
          </div>
        )}
      </div>
      <NumberBox label="Amount" prefix={symbol} value={entry.amount} onChange={(amount) => set({ amount })} />
      <div>
        <p className={`text-[13px] font-semibold ${ink}`}>How often?</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="How often?">
          {HOW_OFTEN.map(([v, label]) => <button key={v} type="button" aria-pressed={entry.every === v} onClick={() => set({ every: v })} className={pill(entry.every === v)}>{label}</button>)}
        </div>
      </div>
      <div>
        <p className={`mb-2 text-[13px] font-semibold ${ink}`}>When?</p>
        <WhenPick entry={entry} now={now} name={entry.name || "This"} onChange={set} />
        {entry.day === 0 && entry.every === 1 && entry.kind !== "in" && <p className={`mt-1.5 text-[13px] leading-5 ${muted}`}>We&apos;ll spread it across the month, which suits things like groceries.</p>}
      </div>
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button type="submit" disabled={!ready} className="h-12 rounded-full bg-[#047857] px-7 text-[15px] font-bold text-white transition enabled:hover:bg-[#065f46] disabled:opacity-40">{isNew ? "Add it" : "Save"}</button>
        {!isNew && <button type="button" onClick={onRemove} className="h-12 text-[14px] font-semibold text-[#b42318] dark:text-[#f3877c]">Remove</button>}
        {!ready && <span className={`text-[13px] ${muted}`}>{entry.amount > 0 ? "Pick the month" : "Add an amount"}</span>}
      </div>
      {!isNew && start.every !== 0 && <p className={`text-[13px] leading-5 ${green}`}>Changes apply to every time it comes up.</p>}
    </form>
  );
}
