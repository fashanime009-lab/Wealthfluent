import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { download } from "@/components/plan/download";
import { card, ink, muted } from "@/components/plan/styles";
import { calendarOf } from "@/services/tools/moneyCalendar";
import { trackEvent } from "@/lib/analytics";

/** The dates as a file any calendar app can open. */
export default function AddToCalendar({ plan, now, today, isExample }) {
  const [done, setDone] = useState(false);
  const { count, text } = calendarOf(plan, now, today, new Date());
  const undated = plan.entries.filter((e) => e.amount > 0 && !e.day).length;
  const save = () => {
    download("finaiw-money-calendar.ics", text, "text/calendar");
    trackEvent("money_calendar_exported");
    setDone(true);
  };
  return (
    <section className={`p-5 sm:p-6 ${card}`} aria-labelledby="file-title">
      <h2 id="file-title" className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Get reminded</h2>
      <p className={`mt-1 text-[14px] leading-6 ${muted}`}>
        We can&apos;t send you alerts, because your dates never leave this device. Your own calendar can. Add them for the next year, with a reminder on the day and a week&apos;s warning for bigger bills and tax.
      </p>
      <button
        type="button"
        onClick={save}
        disabled={count === 0 || isExample}
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#047857] px-5 py-2 text-[14px] font-bold text-white transition enabled:hover:bg-[#065f46] disabled:opacity-45"
      >
        <CalendarPlus size={16} aria-hidden="true" />
        {isExample || count === 0 ? "Add to my calendar" : `Add ${count} ${count === 1 ? "date" : "dates"} to my calendar`}
      </button>
      <p className={`mt-2.5 text-[13px] leading-5 ${muted}`} role="status">
        {isExample
          ? "Start your own calendar first, so you don't get reminders for the example."
          : done
            ? "Downloaded. Open the file to add the dates. For Google Calendar, use a computer: Settings, then Import & export."
            : count === 0
              ? "Give at least one of your bills a day first."
              : undated > 0
                ? `${undated} with no fixed day ${undated === 1 ? "is" : "are"} left out. Amounts are left out too, in case you share your calendar.`
                : "Amounts are left out, in case you share your calendar."}
      </p>
      {!isExample && count > 0 && <p className={`mt-2 text-[13px] leading-5 ${muted}`}>If a date changes later, delete the old ones from your calendar and add them again. Some calendar apps use their own reminder times.</p>}
    </section>
  );
}
