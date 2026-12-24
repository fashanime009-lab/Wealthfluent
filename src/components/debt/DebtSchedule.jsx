import { useState } from "react";
import { Download } from "lucide-react";
import { addMonths, monthName, planCsv } from "@/services/tools/debtPlan";
import { download } from "./download";
import { card, green, ink, muted } from "./debtStyles";

const SHORT = 12;

/** The whole plan, month by month: also the chart's figures as a table. */
export default function DebtSchedule({ plan, debts, result, fmt }) {
  const [all, setAll] = useState(false);
  const rows = all ? result.schedule : result.schedule.slice(0, SHORT);
  const cell = "whitespace-nowrap px-3 py-2.5 text-right font-mono-tech text-[13px] tabular-nums";

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>The plan, month by month</h2>
        <button
          type="button"
          onClick={() => download("debt-payoff-plan.csv", planCsv(plan, result), "text/csv")}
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
              {debts.map((d) => (
                <th key={d.id} scope="col" className="max-w-[150px] truncate px-3 py-2.5 text-right">{d.name || "Unnamed debt"}</th>
              ))}
              <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right">Interest added</th>
              <th scope="col" className="whitespace-nowrap py-2.5 pl-3 text-right">Still owed</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.month} className="border-b border-[#111814]/[0.07] dark:border-[#eef1ec]/[0.07]">
                <th scope="row" className={`sticky left-0 whitespace-nowrap bg-[#ffffff] py-2.5 pr-3 text-left text-[13px] font-semibold dark:bg-[#0f1714] ${ink}`}>
                  {monthName(addMonths(plan.month, s.month - 1), "short")}
                </th>
                {debts.map((d) => {
                  const clears = result.payoffMonth[d.id] === s.month;
                  return (
                    <td key={d.id} className={`${cell} ${clears ? `font-bold ${green}` : ink}`}>
                      {s.payments[d.id] ? fmt(s.payments[d.id]) : "–"}
                      {clears && <span className="block font-sans text-[11.5px]">cleared</span>}
                    </td>
                  );
                })}
                <td className={`${cell} ${muted}`}>{fmt(s.interest)}</td>
                <td className={`${cell} pr-0 font-semibold ${ink}`}>{fmt(s.owed)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {result.schedule.length > SHORT && (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`mt-3 h-10 text-[13.5px] font-bold ${green}`}>
          {all ? "Show the first year only" : `Show all ${result.schedule.length} months`}
        </button>
      )}
    </div>
  );
}
