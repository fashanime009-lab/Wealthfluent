import { useState } from "react";
import { Download } from "lucide-react";
import { download } from "@/components/plan/download";
import { card, green, ink, muted } from "@/components/plan/styles";
import { toCsv } from "@/services/tools/planFiles";

/** Every year of the plan: what goes in or comes out, and what's left. */
export default function RetireTable({ rows, from, fmt }) {
  const [all, setAll] = useState(false);
  const cell = "whitespace-nowrap px-3 py-2.5 text-right font-mono-tech text-[13px] tabular-nums";
  // Shut, it shows every fifth birthday, the last working year and the end.
  const shown = all ? rows : rows.filter((r, i) => r.age % 5 === 0 || r.age === from || i === rows.length - 1);
  const signed = (v) => (Math.abs(v) < 0.5 ? fmt(0) : `${v > 0 ? "+" : "−"}${fmt(Math.abs(v))}`);
  const csv = () => toCsv([["Age", "In or out that year", "Left at the end", "In today's money"], ...rows.map((r) => [r.age, ...[r.moved, r.value, r.today].map((v) => Number(v.toFixed(2)))])]);
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Your money, age by age</h2>
        <button
          type="button"
          onClick={() => download("retirement-plan.csv", csv(), "text/csv")}
          className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}
        >
          <Download size={15} aria-hidden="true" /> Download every year
        </button>
      </div>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Retirement money by age">
        <table className="w-full border-collapse">
          <thead>
            <tr className={`border-b border-[#111814]/15 text-[12.5px] font-semibold dark:border-[#eef1ec]/15 ${muted}`}>
              <th scope="col" className="whitespace-nowrap py-2.5 pr-3 text-left">When you turn</th>
              <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right">In or out that year</th>
              <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right">You have</th>
              <th scope="col" className="whitespace-nowrap py-2.5 pl-3 text-right">In today&apos;s money</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.age} className="border-b border-[#111814]/[0.07] dark:border-[#eef1ec]/[0.07]">
                <th scope="row" className={`whitespace-nowrap py-2.5 pr-3 text-left text-[13px] font-semibold ${ink}`}>
                  {r.age}
                  {r.age === from && <span className={`ml-2 text-[12px] ${green}`}>retire</span>}
                </th>
                <td className={`${cell} ${muted}`}>{signed(r.moved)}</td>
                <td className={`${cell} ${muted}`}>{fmt(r.value)}</td>
                <td className={`${cell} pr-0 font-semibold ${ink}`}>{fmt(r.today)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {shown.length < rows.length || all ? (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`mt-3 h-10 text-[13.5px] font-bold ${green}`}>
          {all ? "Show fewer years" : `Show all ${rows.length} years`}
        </button>
      ) : null}
    </div>
  );
}
