import { CalendarPlus, Download } from "lucide-react";
import { download } from "@/components/plan/download";
import { card, ink, muted } from "@/components/plan/styles";
import { addMonths, monthName, thisMonth } from "@/services/tools/months";
import { bookCsv } from "@/services/tools/netWorthBook";
import { monthlyReminder } from "@/services/tools/planFiles";
import { DAYS, OWE } from "./colors";

const SHOWN = 12;
const button = `inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`;

/** Net worth at each month it was updated, and ways to come back to it. */
export default function WorthHistory({ book, saved, fmt }) {
  const points = book.log.map((e) => ({ month: e.month, net: e.own - e.owe })).slice(-SHOWN);
  const high = Math.max(0, ...points.map((p) => p.net));
  const low = Math.min(0, ...points.map((p) => p.net));
  const span = high - low || 1;
  const zero = (high / span) * 100;
  const signed = (v) => `${v < 0 ? "−" : ""}${fmt(Math.abs(v))}`;
  const remind = () => {
    const start = addMonths(thisMonth(), 3);
    download("net-worth-reminder.ics", monthlyReminder({ month: start, day: 1, every: 3, count: 20, title: "Update my net worth", text: "Takes a minute: change what moved and see if it went up.", path: "/networth-calculator" }), "text/calendar");
  };
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Is it going up?</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>
        {saved
          ? points.length > 1
            ? "Your net worth each month you updated it. Change what moved and this month's bar follows."
            : "This month is your first point. Come back every few months, change what moved, and the line starts to show."
          : "Start your own list and each month you update it is kept here, so you can see whether it rises."}
      </p>
      {saved && points.length > 0 && (
        <div className="mt-5 overflow-x-auto">
          <div className="flex min-w-full gap-2" role="img" aria-label={points.map((p) => `${monthName(p.month, "short")}: ${signed(p.net)}`).join(". ")}>
            {points.map((p) => (
              <div key={p.month} className="min-w-[62px] max-w-[120px] flex-1 text-center">
                <p className={`font-mono-tech mb-1 truncate text-[11.5px] font-semibold tabular-nums ${ink}`}>{signed(p.net)}</p>
                <div className="relative h-32">
                  <span className="absolute inset-x-0 border-t border-[#111814]/25 dark:border-[#eef1ec]/25" style={{ top: `${zero}%` }} />
                  <span
                    className={`absolute inset-x-2 ${p.net < 0 ? "rounded-b-[4px]" : "rounded-t-[4px]"}`}
                    style={{ top: `${p.net < 0 ? zero : ((high - p.net) / span) * 100}%`, height: `${Math.max(1, (Math.abs(p.net) / span) * 100)}%`, backgroundColor: p.net < 0 ? OWE : DAYS }}
                  />
                </div>
                <p className={`mt-1.5 text-[12px] ${muted}`}>{monthName(p.month, "short")}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={remind} className={button}>
          <CalendarPlus size={15} aria-hidden="true" /> Remind me every 3 months
        </button>
        <button type="button" onClick={() => download("net-worth.csv", bookCsv(book), "text/csv")} className={button}>
          <Download size={15} aria-hidden="true" /> Download the list
        </button>
      </div>
    </div>
  );
}
