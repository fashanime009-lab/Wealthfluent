import { useState } from "react";
import { Download } from "lucide-react";
import { download } from "@/components/plan/download";
import { card, green, ink, muted } from "@/components/plan/styles";
import { freedomScore } from "@/services/calculators/fire";
import { toCsv } from "@/services/tools/planFiles";

/** Your money against the FIRE number, a year at a time. */
export default function FireTable({ rows, freeAt, fmt }) {
  const [all, setAll] = useState(false);
  const cell = "whitespace-nowrap px-3 py-2.5 text-right font-mono-tech text-[13px] tabular-nums";
  const short = rows.filter((r, i) => i === 0 || r.age % 5 === 0 || r.age === freeAt || i === rows.length - 1);
  const percent = (r) => (r.share >= 1 ? Math.round(r.share * 100) : freedomScore(r.share));
  const csv = () => toCsv([["Age", "You have", "FIRE number", "Covered %"], ...rows.map((r) => [r.age, Number(r.wealth.toFixed(2)), Number(r.target.toFixed(2)), percent(r)])]);
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Your money against your number</h2>
        <button
          type="button"
          onClick={() => download("fire-plan.csv", csv(), "text/csv")}
          className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}
        >
          <Download size={15} aria-hidden="true" /> Download every year
        </button>
      </div>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Money and FIRE number by age">
        <table className="w-full border-collapse">
          <thead>
            <tr className={`border-b border-[#111814]/15 text-[12.5px] font-semibold dark:border-[#eef1ec]/15 ${muted}`}>
              <th scope="col" className="py-2.5 pr-3 text-left">Age</th>
              <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right">You have</th>
              <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right">FIRE number</th>
              <th scope="col" className="whitespace-nowrap py-2.5 pl-3 text-right">Covered</th>
            </tr>
          </thead>
          <tbody>
            {(all ? rows : short).map((r) => (
              <tr key={r.age} className="border-b border-[#111814]/[0.07] dark:border-[#eef1ec]/[0.07]">
                <th scope="row" className={`whitespace-nowrap py-2.5 pr-3 text-left text-[13px] font-semibold ${ink}`}>
                  {r.age}
                  {r.age === freeAt && <span className={`ml-2 text-[12px] ${green}`}>free</span>}
                </th>
                <td className={`${cell} ${ink}`}>{fmt(r.wealth)}</td>
                <td className={`${cell} ${muted}`}>{fmt(r.target)}</td>
                <td className={`${cell} pr-0 font-semibold ${ink}`}>{percent(r)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {short.length < rows.length && (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`mt-3 h-10 text-[13.5px] font-bold ${green}`}>
          {all ? "Show fewer years" : `Show all ${rows.length} years`}
        </button>
      )}
    </div>
  );
}
