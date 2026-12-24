import { useState } from "react";
import { Download } from "lucide-react";
import { download } from "@/components/plan/download";
import { card, green, ink, muted } from "@/components/plan/styles";
import { toCsv } from "@/services/tools/planFiles";

const SHORT = 5;

/** The investment at the end of each year. rows: [{ year, value }], from year 0. */
export default function LumpTable({ rows, inflation, fmt }) {
  const [all, setAll] = useState(false);
  const years = rows.slice(1).map((r, i) => ({ ...r, grew: r.value - rows[i].value, today: r.value / (1 + inflation / 100) ** r.year }));
  const cell = "whitespace-nowrap px-3 py-2.5 text-right font-mono-tech text-[13px] tabular-nums";
  const csv = () => toCsv([["Year", "Grew by", "Worth", "In today's money"], ...years.map((r) => [r.year, ...[r.grew, r.value, r.today].map((v) => Number(v.toFixed(2)))])]);
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Your money, year by year</h2>
        <button
          type="button"
          onClick={() => download("lumpsum.csv", csv(), "text/csv")}
          className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}
        >
          <Download size={15} aria-hidden="true" /> Download
        </button>
      </div>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Investment by year">
        <table className="w-full border-collapse">
          <thead>
            <tr className={`border-b border-[#111814]/15 text-[12.5px] font-semibold dark:border-[#eef1ec]/15 ${muted}`}>
              <th scope="col" className="py-2.5 pr-3 text-left">Year</th>
              <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right">Grew by</th>
              <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right">Worth</th>
              <th scope="col" className="whitespace-nowrap py-2.5 pl-3 text-right">In today&apos;s money</th>
            </tr>
          </thead>
          <tbody>
            {(all ? years : years.slice(0, SHORT)).map((r) => (
              <tr key={r.year} className="border-b border-[#111814]/[0.07] dark:border-[#eef1ec]/[0.07]">
                <th scope="row" className={`py-2.5 pr-3 text-left text-[13px] font-semibold ${ink}`}>{r.year}</th>
                <td className={`${cell} ${muted}`}>{r.grew < 0 ? "−" : ""}{fmt(Math.abs(r.grew))}</td>
                <td className={`${cell} font-semibold ${ink}`}>{fmt(r.value)}</td>
                <td className={`${cell} pr-0 ${muted}`}>{fmt(r.today)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {years.length > SHORT && (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`mt-3 h-10 text-[13.5px] font-bold ${green}`}>
          {all ? "Show the first 5 years only" : `Show all ${years.length} years`}
        </button>
      )}
    </div>
  );
}
