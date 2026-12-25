import { useId, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { download } from "@/components/plan/download";
import { card, field, ink, muted, panel } from "@/components/plan/styles";
import { monthsToCushion, paydayReminder, perWeek } from "@/services/tools/budgetPlan";
import { addMonths } from "@/services/tools/months";
import { KIND, UNUSED } from "./kinds";

/** The budget as things to do on payday. */
export default function Payday({ plan, sums, now, fmt }) {
  const id = useId();
  const [day, setDay] = useState(1);
  const { totals, aside } = sums;
  const later = aside.need + aside.want;
  const needs = totals.need - aside.need;
  const wants = totals.want - aside.want;
  const months = monthsToCushion(plan);
  const steps = [
    totals.save > 0 && {
      kind: "save",
      title: `Move ${fmt(totals.save)} to savings first`,
      text: months ? `If all of it built an emergency fund, you'd have 3 months of needs in ${months} month${months === 1 ? "" : "s"}.` : "Set it to go out by itself, the day after payday.",
    },
    later >= 1 && {
      kind: "later",
      title: `Put ${fmt(later)} in a separate pot`,
      text: "For the bills and treats that don't come monthly, so the money is there when they do.",
    },
    needs >= 1 && {
      kind: "need",
      title: `Keep ${fmt(needs)} for this month's needs`,
      text: "Rent and bills come out of this, so leave it where they're paid from.",
    },
    wants >= 1 && {
      kind: "want",
      title: `Spend up to ${fmt(perWeek(wants))} a week on wants`,
      text: `That's ${fmt(wants)} a month, spread evenly over the year.`,
    },
  ].filter(Boolean);
  const addReminder = () => {
    const passed = day < new Date().getDate();
    download("payday-reminder.ics", paydayReminder(passed ? addMonths(now, 1) : now, day), "text/calendar");
  };

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What to do on payday</h2>
      <ol className="mt-4 space-y-2.5">
        {steps.map((s) => (
          <li key={s.kind} className={`flex gap-3 px-4 py-3.5 ${panel}`}>
            <span className="w-1.5 flex-none rounded-full" style={{ backgroundColor: KIND[s.kind]?.color ?? UNUSED }} />
            <span className="min-w-0">
              <span className={`block text-[14.5px] font-semibold ${ink}`}>{s.title}</span>
              <span className={`mt-0.5 block text-[13px] leading-5 ${muted}`}>{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#111814]/10 pt-5 dark:border-[#eef1ec]/10">
        <label htmlFor={`${id}-day`} className={`text-[13.5px] font-semibold ${ink}`}>I&apos;m paid on day</label>
        <select id={`${id}-day`} value={day} onChange={(e) => setDay(Number(e.target.value))} className={`h-10 px-2 text-[14px] font-semibold ${field} ${ink}`}>
          {Array.from({ length: 28 }, (_, i) => (
            <option key={i} value={i + 1}>{i + 1}</option>
          ))}
        </select>
        <button type="button" onClick={addReminder} className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}>
          <CalendarPlus size={15} /> Remind me
        </button>
      </div>
    </div>
  );
}
