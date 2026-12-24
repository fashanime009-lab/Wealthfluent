import { useState } from "react";
import { Download } from "lucide-react";
import { download } from "@/components/plan/download";
import { card, green, ink, muted } from "@/components/plan/styles";
import { toCsv } from "@/services/tools/planFiles";

const SHORT = 5;

/** The visitor's own loan year by year, with every month in the download. */
export default function LoanSchedule({ plan, perYear, fmt }) {
  const [all, setAll] = useState(false);
  const shown = all ? perYear : perYear.slice(0, SHORT);
  const cell = "whitespace-nowrap px-3 py-2.5 text-right font-mono-tech text-[13px] tabular-nums";
  const csv = () =>
    toCsv([
      ["Payment", "Paid", "Interest", "Off the loan", "Still owed"],
      ...plan.rows.map((r) => [r.month, ...[r.paid, r.interest, r.principal, r.balance].map((v) => Number(v.toFixed(2)))]),
    ]);

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Your loan, year by year</h2>
        <button
          type="button"
          onClick={() => download("loan-schedule.csv", csv(), "text/csv")}
          className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}
        >
          <Download size={15} aria-hidden="true" /> Download every month
        </button>
      </div>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Loan by year">
        <table className="w-full border-collapse">
          <thead>
            <tr className={`border-b border-[#111814]/15 text-[12.5px] font-semibold dark:border-[#eef1ec]/15 ${muted}`}>
              <th scope="col" className="py-2.5 pr-3 text-left">Year</th>
              <th scope="col" className="px-3 py-2.5 text-right">Interest</th>
              <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right">Off the loan</th>
              <th scope="col" className="whitespace-nowrap py-2.5 pl-3 text-right">Still owed</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((y) => (
              <tr key={y.year} className="border-b border-[#111814]/[0.07] dark:border-[#eef1ec]/[0.07]">
                <th scope="row" className={`py-2.5 pr-3 text-left text-[13px] font-semibold ${ink}`}>{y.year}</th>
                <td className={`${cell} ${muted}`}>{fmt(y.interest)}</td>
                <td className={`${cell} ${muted}`}>{fmt(y.principal)}</td>
                <td className={`${cell} pr-0 font-semibold ${ink}`}>{fmt(y.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {perYear.length > SHORT && (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`mt-3 h-10 text-[13.5px] font-bold ${green}`}>
          {all ? "Show the first 5 years only" : `Show all ${perYear.length} years`}
        </button>
      )}
    </div>
  );
}
