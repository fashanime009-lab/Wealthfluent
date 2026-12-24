import { useId, useState } from "react";
import { Check, Link2, Pencil, Plus, Trash2 } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { planColor } from "@/components/plan/colors";
import { card, field, green, ink, muted, panel } from "@/components/plan/styles";
import { MAX_GOALS } from "@/services/tools/goalPlan";
import { monthName, monthsBetween, pad } from "@/services/tools/months";

const KINDS = ["Emergency fund", "Home down payment", "Wedding", "Holiday", "Car", "Education", "Retirement"];
const IMPORTANCE = [
  { value: 3, label: "Must have" },
  { value: 2, label: "Want" },
  { value: 1, label: "Nice to have" },
];
const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleDateString("en-GB", { month: "long" }));

const wide = "inline-flex h-10 items-center rounded-full border border-[#111814]/12 bg-[#ffffff] px-4 text-[13.5px] font-semibold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:bg-[#0f1714] dark:hover:border-[#34d399]";

function Editor({ goal, month, symbol, onChange, onDone, onRemove }) {
  const id = useId();
  const year = Number(goal.due.slice(0, 4));
  const now = Number(month.slice(0, 4));
  const years = Array.from({ length: 51 }, (_, i) => now + i);
  if (!years.includes(year)) years.unshift(year);
  const box = `h-11 w-full px-2.5 text-[15px] outline-none focus:ring-2 focus:ring-[#047857]/50 dark:focus:ring-[#34d399]/50 ${field} ${ink}`;
  const soon = monthsBetween(month, goal.due) < 36;

  return (
    <div className={`p-4 sm:p-5 ${panel}`}>
      <label htmlFor={`${id}-name`} className={`text-[13px] font-semibold ${ink}`}>Name</label>
      <input id={`${id}-name`} value={goal.name} maxLength={40} onChange={(e) => onChange({ name: e.target.value })} placeholder="Wedding, new car…" className={`mt-1.5 px-3 ${box}`} />

      <div className="mt-4 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
        <NumberBox label="What it costs" prefix={symbol} value={goal.target} onChange={(target) => onChange({ target, since: month })} />
        <NumberBox label="Saved so far" prefix={symbol} value={goal.saved} onChange={(saved) => onChange({ saved })} />
      </div>

      <fieldset className="mt-4">
        <legend className={`text-[13px] font-semibold ${ink}`}>When you need it</legend>
        <div className="mt-1.5 grid grid-cols-[1.4fr_1fr] gap-2">
          <select aria-label="Month" value={goal.due.slice(5, 7)} onChange={(e) => onChange({ due: `${year}-${e.target.value}` })} className={box}>
            {MONTHS.map((m, i) => (
              <option key={m} value={pad(i + 1)}>{m}</option>
            ))}
          </select>
          <select aria-label="Year" value={year} onChange={(e) => onChange({ due: `${e.target.value}-${goal.due.slice(5, 7)}` })} className={box}>
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </fieldset>

      <fieldset className="mt-4">
        <legend className={`text-[13px] font-semibold ${ink}`}>How much it matters</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {IMPORTANCE.map((o) => {
            const on = goal.importance === o.value;
            return (
              <label
                key={o.value}
                className={`flex h-11 cursor-pointer items-center justify-center rounded-lg px-1 text-center text-[13px] font-semibold leading-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#34d399] ${on ? "bg-[#047857] text-white" : `${field} ${ink}`}`}
              >
                <input type="radio" name={`${id}-importance`} checked={on} onChange={() => onChange({ importance: o.value })} className="sr-only" />
                {o.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
        <NumberBox label="Growth a year" suffix="%" max={30} value={goal.rate} onChange={(rate) => onChange({ rate })} hint="What your savings earn. 0 for cash." />
        <NumberBox label="Price rise a year" suffix="%" max={30} value={goal.inflation} onChange={(inflation) => onChange({ inflation, since: month })} hint="0 if the cost is already the future price." />
      </div>
      {goal.rate > 8 && soon && (
        <p className="mt-3 text-[12.5px] leading-5 text-[#92580a] dark:text-[#f2c14e]">
          {goal.rate}% usually means shares, and this is under 3 years away. A fall just before you need the money could leave you short. A deposit or
          savings account is safer.
        </p>
      )}
      {goal.linkedTo && (
        <p className={`mt-3 flex gap-1.5 text-[12.5px] leading-5 ${muted}`}>
          <Link2 size={14} className="mt-0.5 flex-none" /> Linked to My goals. Saving you tick off here is added there too.
        </p>
      )}

      <div className="mt-5 flex items-center justify-between">
        <button type="button" onClick={onRemove} className="inline-flex h-10 items-center gap-1.5 text-[13.5px] font-semibold text-[#b42318] dark:text-[#f3877c]">
          <Trash2 size={15} /> Remove
        </button>
        <button type="button" onClick={onDone} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#047857] px-5 text-[13.5px] font-bold text-white transition hover:bg-[#065f46]">
          <Check size={15} /> Done
        </button>
      </div>
    </div>
  );
}

export default function GoalList({ goals, month, editing, setEditing, onAdd, onChange, onRemove, waiting, onImport, fmt, symbol }) {
  const [adding, setAdding] = useState(false);
  const choosing = adding || goals.length === 0;

  return (
    <div className={`p-5 sm:p-6 ${card}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className={`font-display text-[19px] font-bold tracking-[-0.01em] ${ink}`}>Your goals</h2>
        {!choosing && goals.length < MAX_GOALS && (
          <button type="button" onClick={() => setAdding(true)} className={`inline-flex h-10 items-center gap-1 rounded-full bg-[#047857]/10 px-4 text-[13.5px] font-bold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}>
            <Plus size={15} /> Add a goal
          </button>
        )}
      </div>

      {choosing && (
        <div className={`mt-4 p-4 ${panel}`}>
          <p className={`text-[14px] font-semibold ${ink}`}>{goals.length ? "What are you saving for?" : "Start with one. What are you saving for?"}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[...KINDS, "Something else"].map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  onAdd(kind === "Something else" ? "" : kind);
                  setAdding(false);
                }}
                className={`${wide} ${ink}`}
              >
                {kind}
              </button>
            ))}
          </div>
          {goals.length > 0 && (
            <button type="button" onClick={() => setAdding(false)} className={`mt-3 text-[13px] font-semibold ${muted}`}>Cancel</button>
          )}
        </div>
      )}

      {waiting > 0 && goals.length < MAX_GOALS && (
        <button type="button" onClick={onImport} className={`mt-4 gap-1.5 ${wide} ${ink}`}>
          <Link2 size={15} /> Bring in {waiting} from My goals
        </button>
      )}

      <ul className="mt-4 space-y-2.5">
        {goals.map((g) => (
          <li key={g.id}>
            {editing === g.id ? (
              <Editor goal={g} month={month} symbol={symbol} onChange={(change) => onChange(g.id, change)} onDone={() => setEditing(null)} onRemove={() => onRemove(g.id)} />
            ) : (
              <button
                type="button"
                onClick={() => setEditing(g.id)}
                className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:ring-1 hover:ring-[#047857]/40 dark:hover:ring-[#34d399]/40 ${panel}`}
              >
                <span className="h-9 w-2 flex-none rounded-full" style={{ backgroundColor: planColor(g) }} />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-[14.5px] font-semibold ${ink}`}>{g.name || "Unnamed goal"}</span>
                  <span className={`block text-[12.5px] leading-5 ${muted}`}>
                    {IMPORTANCE.find((o) => o.value === g.importance).label} · by {monthName(g.due, "short")}
                    {g.saved > 0 && ` · ${fmt(g.saved)} saved`}
                  </span>
                </span>
                <span className={`font-mono-tech text-[15.5px] font-semibold tabular-nums ${ink}`}>{g.target > 0 ? fmt(g.target) : "Add cost"}</span>
                <Pencil size={14} className={`flex-none ${muted}`} aria-label="Edit" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
