import { useState } from "react";
import { X } from "lucide-react";
import { field, green, ink, muted, panel } from "@/components/plan/styles";
import { yearsOf } from "@/services/tools/budgetPlan";
import { firstMonth } from "@/services/tools/financialYear";
import { addMonths, monthName } from "@/services/tools/months";
import Balance from "./Balance";
import { KIND } from "./kinds";

const cell = "whitespace-nowrap py-2.5 pl-4 text-right font-mono-tech text-[13.5px] tabular-nums";
const first = "sticky left-0 z-[1] bg-[#ffffff] py-1 pr-2 text-left dark:bg-[#0f1714]";

function Tile({ name, color, total, average, note, fmt, balance }) {
  return (
    <li className={`min-w-0 px-4 py-3 ${panel}`}>
      <span className={`flex items-center gap-1.5 text-[12.5px] font-semibold ${muted}`}>
        {color && <span className="h-2.5 w-2.5 flex-none rounded-[3px]" style={{ backgroundColor: color }} />}
        {name}
      </span>
      {total === null ? (
        <span className={`mt-1 block text-[15px] ${muted}`}>Not filled in</span>
      ) : (
        <>
          {balance ? <Balance value={total} fmt={fmt} className="mt-1 block text-[17px]" /> : <span className={`mt-1 block font-mono-tech text-[17px] font-semibold tabular-nums ${ink}`}>{fmt(total)}</span>}
          {average !== null && <span className={`mt-0.5 block text-[12.5px] ${muted}`}>{fmt(average)} a month</span>}
          {note && <span className={`mt-0.5 block text-[12.5px] ${muted}`}>{note}</span>}
        </>
      )}
    </li>
  );
}

function Table({ caption, head, rows, out, fmt }) {
  const columns = ["Money in", ...(out ? ["Money out"] : []), "Needs", "Wants", "Saved", "Left"];
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className={`text-[12.5px] ${muted}`}>
            <th scope="col" className={`${first} font-semibold`}>{head}</th>
            {columns.map((c) => <th key={c} scope="col" className="whitespace-nowrap py-2 pl-4 text-right font-semibold">{c}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#111814]/8 dark:divide-[#eef1ec]/10">
          {rows.map((r) => (
            <tr key={r.key} className={r.usual ? "bg-[#047857]/[0.06] dark:bg-[#34d399]/[0.07]" : ""}>
              <th scope="row" className={`${first} text-[13.5px] font-semibold ${ink}`}>{r.name}</th>
              <td className={`${cell} ${ink}`}>{r.income === null ? "–" : fmt(r.income)}</td>
              {out && <td className={`${cell} ${ink}`}>{r.need === null ? "–" : fmt(r.need + r.want)}</td>}
              {[r.need, r.want, r.saved].map((v, i) => <td key={i} className={`${cell} ${v === null ? muted : ink}`}>{v === null ? "–" : fmt(v)}</td>)}
              <td className={cell}>{r.left === null ? <span className={muted}>–</span> : <Balance value={r.left} fmt={fmt} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Recorded money, one financial year at a time. With onPick, each month opens
 * its form. `usual` is a budget's own month, { income, need, want, saved, left }.
 */
export default function YearSplit({ plan, now, start, month, onPick, onRemove, usual, out = false, fmt }) {
  const years = yearsOf(plan, start);
  const [chosen, setChosen] = useState(null);
  const y = years.find((o) => o.year === chosen) ?? years[0];
  const usualRow = usual && { key: "usual", name: "Your budget", usual: true, ...usual };
  if (!y) return usualRow ? <Table caption="A month in your budget" head="Month" rows={[usualRow]} out={out} fmt={fmt} /> : null;

  const recorded = Object.fromEntries(y.months.map((m) => [m.month, m]));
  const all = Array.from({ length: 12 }, (_, i) => addMonths(firstMonth(y.year, start), i)).filter((m) => m <= now);
  const named = (m, text) =>
    onPick ? (
      <button type="button" onClick={() => onPick(m)} aria-current={m === month} className={`min-h-10 text-left ${m === month ? green : ""}`}>
        {text}
        {!recorded[m]?.spent && <span className={`block text-[12px] font-semibold ${green}`}>{recorded[m] ? "Add spending" : "Add"}</span>}
      </button>
    ) : (
      <span className="flex min-h-10 items-center">{text}</span>
    );
  const rows = all.map((m) => {
    const r = recorded[m];
    return {
      key: m,
      name: (
        <span className="flex items-center gap-1">
          {named(m, monthName(m, "short"))}
          {onRemove && r?.spent && (
            <button type="button" onClick={() => onRemove(m)} aria-label={`Remove spending for ${monthName(m)}`} className={`grid h-9 w-9 flex-none place-items-center rounded-full ${muted}`}><X size={14} /></button>
          )}
        </span>
      ),
      income: r?.income ?? null,
      need: r?.spent?.need ?? null,
      want: r?.spent?.want ?? null,
      saved: r?.spent?.save ?? null,
      left: r?.left ?? null,
    };
  });
  const { average } = y;
  const got = (v) => (y.filled ? v : null);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={`text-[13.5px] ${muted}`} role="status">
          Income for {y.months.length} of {all.length} months, spending for {y.filled}. Averages use only those months.
        </p>
        <select aria-label="Year" value={y.year} onChange={(e) => setChosen(e.target.value)} className={`h-11 px-3 text-[14px] font-semibold ${field} ${ink}`}>
          {years.map((o) => <option key={o.year} value={o.year}>{start === 1 ? o.label : `FY ${o.label}`}</option>)}
        </select>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        <Tile name="Money in" total={y.income} average={average.income} fmt={fmt} />
        <Tile name="Needs" color={KIND.need.color} total={got(y.need)} average={average.need} fmt={fmt} />
        <Tile name="Wants" color={KIND.want.color} total={got(y.want)} average={average.want} fmt={fmt} />
        <Tile name="Saved" color={KIND.save.color} total={got(y.saved)} average={average.saved} fmt={fmt} />
        <Tile name="Left" total={y.left} average={null} note={y.filled < y.months.length ? `In the ${y.filled} ${y.filled === 1 ? "month" : "months"} with spending` : null} fmt={fmt} balance />
      </ul>
      <Table caption={`Each month of ${y.label}`} head="Month" rows={usualRow ? [usualRow, ...rows] : rows} out={out} fmt={fmt} />
      {years.length > 1 && (
        <>
          <h3 className={`mt-6 text-[15px] font-bold ${ink}`}>Year by year</h3>
          <Table
            caption="Every year you've recorded"
            head="Year"
            out={out}
            fmt={fmt}
            rows={years.map((o) => ({
              key: o.year,
              name: <button type="button" onClick={() => setChosen(o.year)} className={`min-h-10 ${o === y ? green : ""}`}>{o.label}</button>,
              income: o.income,
              need: o.filled ? o.need : null,
              want: o.filled ? o.want : null,
              saved: o.filled ? o.saved : null,
              left: o.left,
            }))}
          />
        </>
      )}
    </div>
  );
}
