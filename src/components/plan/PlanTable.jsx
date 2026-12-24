import { useState } from "react";
import { Download } from "lucide-react";
import { addMonths, monthName } from "@/services/tools/months";
import { download } from "./download";
import { card, green, ink, muted } from "./styles";

const SHORT = 12;

/**
 * The whole plan, month by month, with a spreadsheet download.
 *
 * items    the debts or goals, one column each
 * amounts  (row) => { [id]: this month's payment }
 * done     { [id]: the month it's finished in }, marked with `doneText`
 * extra    [{ head, value: (row) => text, strong }]: columns after the items
 * csv      () => the file's text
 */
export default function PlanTable({ start, items, rows, amounts, done, doneText, extra, fmt, csv, fileName }) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, SHORT);
  const cell = "whitespace-nowrap px-3 py-2.5 text-right font-mono-tech text-[13px] tabular-nums";

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>The plan, month by month</h2>
        <button
          type="button"
          onClick={() => download(fileName, csv(), "text/csv")}
          className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}
        >
          <Download size={15} /> Download as a spreadsheet
        </button>
      </div>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Payments by month">
        <table className="w-full border-collapse">
          <thead>
            <tr className={`border-b border-[#111814]/15 text-[12.5px] font-semibold dark:border-[#eef1ec]/15 ${muted}`}>
              <th scope="col" className="sticky left-0 bg-[#ffffff] py-2.5 pr-3 text-left dark:bg-[#0f1714]">Month</th>
              {items.map((d) => (
                <th key={d.id} scope="col" className="max-w-[150px] truncate px-3 py-2.5 text-right">{d.name}</th>
              ))}
              {extra.map((e) => (
                <th key={e.head} scope="col" className="whitespace-nowrap px-3 py-2.5 text-right last:pr-0">{e.head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.month} className="border-b border-[#111814]/[0.07] dark:border-[#eef1ec]/[0.07]">
                <th scope="row" className={`sticky left-0 whitespace-nowrap bg-[#ffffff] py-2.5 pr-3 text-left text-[13px] font-semibold dark:bg-[#0f1714] ${ink}`}>
                  {monthName(addMonths(start, row.month - 1), "short")}
                </th>
                {items.map((d) => {
                  const finished = done[d.id] === row.month;
                  const amount = amounts(row)[d.id];
                  return (
                    <td key={d.id} className={`${cell} ${finished ? `font-bold ${green}` : ink}`}>
                      {amount ? fmt(amount) : "–"}
                      {finished && <span className="block font-sans text-[11.5px]">{doneText}</span>}
                    </td>
                  );
                })}
                {extra.map((e) => (
                  <td key={e.head} className={`${cell} last:pr-0 ${e.strong ? `font-semibold ${ink}` : muted}`}>{e.value(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > SHORT && (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`mt-3 h-10 text-[13.5px] font-bold ${green}`}>
          {all ? "Show the first year only" : `Show all ${rows.length} months`}
        </button>
      )}
    </div>
  );
}
