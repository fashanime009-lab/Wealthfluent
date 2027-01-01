import { useState } from "react";
import { Download } from "lucide-react";
import { download } from "@/components/plan/download";
import { card, green, ink, muted } from "@/components/plan/styles";
import { toCsv } from "@/services/tools/planFiles";

const SHORT = 5;

/** Year by year. rows: [{ year, cost, buys }], from year 0. */
export default function PriceTable({ rows, amount, fmt }) {
  const [all, setAll] = useState(false);
  const later = rows.slice(1);
  const cell = "whitespace-nowrap px-3 py-2.5 text-right font-mono-tech text-[13px] tabular-nums";
  const csv = () => toCsv([["Year", "Costs", "The same money buys"], ...rows.map((r) => [r.year, Number(r.cost.toFixed(2)), Number(r.buys.toFixed(2))])]);
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>{fmt(amount)}, year by year</h2>
        <button type="button" onClick={() => download("inflation.csv", csv(), "text/csv")} className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}>
          <Download size={15} aria-hidden="true" /> Download
        </button>
      </div>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Prices by year">
        <table className="w-full border-collapse">
          <thead>
            <tr className={`border-b border-[#111814]/15 text-[12.5px] font-semibold dark:border-[#eef1ec]/15 ${muted}`}>
              <th scope="col" className="py-2.5 pr-3 text-left">Year</th>
              <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right">It will cost</th>
              <th scope="col" className="whitespace-nowrap py-2.5 pl-3 text-right">Your money buys</th>
            </tr>
          </thead>
          <tbody>
            {(all ? later : later.slice(0, SHORT)).map((r) => (
              <tr key={r.year} className="border-b border-[#111814]/[0.07] dark:border-[#eef1ec]/[0.07]">
                <th scope="row" className={`py-2.5 pr-3 text-left text-[13px] font-semibold ${ink}`}>{r.year}</th>
                <td className={`${cell} font-semibold ${ink}`}>{fmt(r.cost)}</td>
                <td className={`${cell} pr-0 ${muted}`}>{fmt(r.buys)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {later.length > SHORT && (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`mt-3 h-10 text-[13.5px] font-bold ${green}`}>
          {all ? "Show the first 5 years only" : `Show all ${later.length} years`}
        </button>
      )}
    </div>
  );
}
