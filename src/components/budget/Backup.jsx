import { useRef, useState } from "react";
import { Download, FileDown, Upload } from "lucide-react";
import { download } from "@/components/plan/download";
import { card, ink, muted } from "@/components/plan/styles";
import { backupOf, budgetCsv, readBackup } from "@/services/tools/budgetPlan";

const button = `inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`;
const LARGEST = 3_000_000;

/** Take the budget away as a file, and bring it back. */
export default function Backup({ plan, start, now, isExample, onRestore }) {
  const input = useRef(null);
  const [waiting, setWaiting] = useState(null);
  const [message, setMessage] = useState(null);

  const restore = (next) => {
    onRestore(next);
    setWaiting(null);
    setMessage("Your budget is back.");
  };
  const read = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setWaiting(null);
    const next = file.size > LARGEST ? null : readBackup(await file.text().catch(() => ""), now);
    if (!next) setMessage("That file isn't a FINAIW budget backup. Look for one called finaiw-budget-backup.json.");
    else if (isExample) restore(next);
    else {
      setMessage(null);
      setWaiting(next);
    }
  };

  return (
    <section className={`p-5 sm:p-7 ${card}`} aria-label="Keep a copy">
      <h2 className={`font-display text-[19px] font-bold tracking-[-0.01em] ${ink}`}>Keep a copy</h2>
      <p className={`mt-1 max-w-[70ch] text-[13.5px] leading-6 ${muted}`}>
        Your budget is only in this browser, so clearing the browser deletes it. Download a backup now and then, or to move to another device.
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {!isExample && (
          <button type="button" onClick={() => download("finaiw-budget-backup.json", backupOf(plan), "application/json")} className={button}>
            <Download size={15} /> Download backup
          </button>
        )}
        <button type="button" onClick={() => input.current?.click()} className={button}>
          <Upload size={15} /> Restore a backup
        </button>
        <input ref={input} type="file" accept=".json,application/json" onChange={read} className="hidden" aria-label="Backup file" />
        <button type="button" onClick={() => download("my-budget.csv", budgetCsv(plan, start), "text/csv")} className={button}>
          <FileDown size={15} /> Spreadsheet
        </button>
      </div>
      {waiting && (
        <div className="mt-4 rounded-xl bg-[#f2c14e]/20 p-4 dark:bg-[#f2c14e]/12">
          <p className={`text-[14px] leading-6 ${ink}`}>This replaces the budget you have here now, including every month you&apos;ve recorded.</p>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => restore(waiting)} className="h-10 rounded-full bg-[#b42318] px-5 text-[13.5px] font-bold text-white">Replace my budget</button>
            <button type="button" onClick={() => setWaiting(null)} className={`h-10 text-[13.5px] font-semibold ${muted}`}>Keep what I have</button>
          </div>
        </div>
      )}
      {message && <p role="status" className={`mt-3 text-[13.5px] ${ink}`}>{message}</p>}
    </section>
  );
}
