import { useState } from "react";
import { Plus, X } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { card, field, green, ink, muted, panel } from "@/components/plan/styles";
import { KINDS, MAX_ENTRIES, fallsIn } from "@/services/tools/moneyCalendar";
import { addMonths, monthName } from "@/services/tools/months";
import { HOW_OFTEN, KIND } from "./kinds";

const select = `h-[46px] w-full min-w-0 px-2 text-[13.5px] font-semibold ${field} ${ink}`;

// The months one can be in: the next few, whichever year the first one was.
function MonthPick({ entry, name, now, onChange }) {
  const options = Array.from({ length: entry.every || 12 }, (_, i) => addMonths(now, i));
  const value = entry.month ? (options.find((m) => fallsIn(entry, m)) ?? entry.month) : "";
  return (
    <select aria-label={`${name}, which month`} value={value} onChange={(e) => onChange({ month: e.target.value })} className={`${select} ${value ? "" : "border-[#b45309]! dark:border-[#f2c14e]!"}`}>
      {!value && <option value="" disabled>Which month?</option>}
      {value && !options.includes(value) && <option value={value}>{monthName(value)}, passed</option>}
      {options.map((m) => <option key={m} value={m}>{monthName(m, "short")}</option>)}
    </select>
  );
}

function Row({ entry, now, symbol, onChange, onRemove }) {
  const name = entry.name || "Unnamed";
  return (
    <li className={`p-3 ${panel}`}>
      <div className="flex items-center gap-2">
        <input
          value={entry.name}
          maxLength={40}
          aria-label="Name"
          placeholder="Name it"
          onChange={(e) => onChange({ name: e.target.value })}
          className={`h-9 w-full min-w-0 rounded-md bg-transparent px-1 text-[14.5px] font-semibold outline-none focus:ring-2 focus:ring-[#047857]/50 dark:focus:ring-[#34d399]/50 ${ink}`}
        />
        <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} className={`grid h-9 w-9 flex-none place-items-center rounded-full transition hover:bg-[#111814]/5 dark:hover:bg-[#eef1ec]/10 ${muted}`}>
          <X size={16} />
        </button>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-2">
        <NumberBox label={`${name}, amount`} hideLabel prefix={symbol} value={entry.amount} onChange={(amount) => onChange({ amount })} />
        <select
          aria-label={`${name}, how often`}
          value={entry.every}
          onChange={(e) => {
            const every = Number(e.target.value);
            onChange({ every, month: every === 1 ? now : entry.every === 1 ? null : entry.month });
          }}
          className={select}
        >
          {HOW_OFTEN.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        {entry.every !== 1 && <MonthPick entry={entry} name={name} now={now} onChange={onChange} />}
        <select aria-label={`${name}, which day`} value={entry.day} onChange={(e) => onChange({ day: Number(e.target.value) })} className={`${select} ${entry.every === 1 ? "col-span-2" : ""}`}>
          <option value={0}>no fixed day</option>
          {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>on day {i + 1}{i === 30 ? " (or the last)" : ""}</option>)}
        </select>
      </div>
    </li>
  );
}

function Group({ kind, plan, now, symbol, onAdd, onEntry, onRemove }) {
  const [adding, setAdding] = useState(false);
  const entries = plan.entries.filter((e) => e.kind === kind);
  const have = new Set(entries.map((e) => e.name));
  const pill = `h-10 rounded-full border border-[#111814]/12 px-4 text-[13.5px] font-semibold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`;
  return (
    <section className={`p-5 sm:p-6 ${card}`} aria-label={KIND[kind].name}>
      <h2 className={`font-display flex items-center gap-2 text-[19px] font-bold tracking-[-0.01em] ${ink}`}>
        <span className="h-3 w-3 flex-none rounded-full" style={{ backgroundColor: KIND[kind].color }} />
        {KIND[kind].name}
      </h2>
      <p className={`mt-0.5 text-[13px] leading-5 ${muted}`}>{KIND[kind].hint}</p>
      <ul className={`mt-3.5 grid grid-cols-1 gap-2 ${kind === "out" ? "sm:grid-cols-2" : ""}`}>
        {entries.map((e) => <Row key={e.id} entry={e} now={now} symbol={symbol} onChange={(patch) => onEntry(e.id, patch)} onRemove={() => onRemove(e.id)} />)}
      </ul>
      {plan.entries.length < MAX_ENTRIES &&
        (adding ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {[...KIND[kind].add.filter((n) => !have.has(n)), "Something else"].map((name) => (
              <button key={name} type="button" className={pill} onClick={() => { onAdd(kind, name === "Something else" ? "" : name); setAdding(false); }}>{name}</button>
            ))}
            <button type="button" onClick={() => setAdding(false)} className={`h-10 px-2 text-[13px] font-semibold ${muted}`}>Cancel</button>
          </div>
        ) : (
          <button type="button" onClick={() => setAdding(true)} aria-label={`Add to ${KIND[kind].name}`} className={`mt-3 inline-flex h-10 items-center gap-1 rounded-full bg-[#047857]/10 px-4 text-[13.5px] font-bold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}>
            <Plus size={15} /> Add
          </button>
        ))}
    </section>
  );
}

export default function Entries(props) {
  const group = (kind) => <Group key={kind} kind={kind} {...props} />;
  return (
    <div id="entries" className="mt-6 grid scroll-mt-28 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      {group("out")}
      <div className="space-y-6">{KINDS.filter((k) => k !== "out").map(group)}</div>
    </div>
  );
}
