import { useState } from "react";
import { CalendarPlus, Check, Undo2 } from "lucide-react";
import { addMonths, monthName, monthsBetween, owedOn, planCalendar } from "@/services/tools/debtPlan";
import { trackEvent } from "@/lib/analytics";
import { debtColor } from "./debtColors";
import { download } from "./download";
import { card, field, green, ink, muted, panel } from "./debtStyles";

/** What to pay this month, ticked off as it's paid. */
export default function DebtMonth({ plan, result, debts, isExample, now, fmt, onPaid, onUndo, onCatchUp, onStart }) {
  const [day, setDay] = useState(1);
  const first = result.schedule[0];
  const total = Object.values(first.payments).reduce((a, b) => a + b, 0);
  const ahead = monthsBetween(now, plan.month); // > 0 once this month is ticked off
  const last = plan.log.at(-1);
  const paid = plan.log.reduce((sum, e) => sum + e.paid, 0);
  const interest = plan.log.reduce((sum, e) => sum + e.interest, 0);

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What to pay in {monthName(plan.month)}</h2>
        <p className={`font-mono-tech text-[18px] font-semibold tabular-nums ${green}`}>{fmt(total)}</p>
      </div>

      {!isExample && ahead < 0 && (
        <div className="mt-4 rounded-xl bg-[#f2c14e]/20 p-4 text-[13.5px] leading-6 dark:bg-[#f2c14e]/12">
          <p className={ink}>
            Your plan is still on {monthName(plan.month)}. If you made that payment, tick it off below. Or update your balances to
            today&apos;s and carry on from now.
          </p>
          <button type="button" onClick={onCatchUp} className={`mt-1 h-9 text-[13.5px] font-bold underline underline-offset-4 ${ink}`}>
            Carry on from {monthName(now)}
          </button>
        </div>
      )}

      <ul className="mt-4 space-y-2">
        {debts
          .filter((d) => first.payments[d.id] > 0)
          .map((d) => (
            <li key={d.id} className={`flex items-center gap-3 px-4 py-3 ${panel}`}>
              <span className="h-8 w-2 flex-none rounded-full" style={{ backgroundColor: debtColor(d) }} />
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-[14.5px] font-semibold ${ink}`}>{d.name || "Unnamed debt"}</span>
                <span className={`block text-[12.5px] ${muted}`}>
                  {first.balances[d.id] === 0
                    ? "This clears it"
                    : first.payments[d.id] > d.minPayment + 0.5
                      ? `${fmt(d.minPayment)} plus ${fmt(first.payments[d.id] - d.minPayment)} extra`
                      : "The usual payment"}
                </span>
              </span>
              <span className={`font-mono-tech text-[16px] font-semibold tabular-nums ${ink}`}>{fmt(first.payments[d.id])}</span>
            </li>
          ))}
      </ul>

      {isExample ? (
        <div className="mt-5">
          <button type="button" onClick={onStart} className="h-11 rounded-full bg-[#047857] px-6 text-[14px] font-bold text-white transition hover:bg-[#065f46]">
            Start my own plan
          </button>
          <p className={`mt-2 text-[13px] leading-5 ${muted}`}>With your own debts here, you can tick off each month and see how far you&apos;ve come.</p>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {ahead <= 0 ? (
              <button
                type="button"
                onClick={() => {
                  onPaid();
                  trackEvent("debt_plan_payment_ticked");
                }}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#047857] px-6 text-[14px] font-bold text-white transition hover:bg-[#065f46]"
              >
                <Check size={16} /> I&apos;ve paid this
              </button>
            ) : (
              <p className={`text-[14px] font-semibold ${green}`}>
                {monthName(last?.month ?? addMonths(plan.month, -1))} is done. Come back in {monthName(plan.month)}.
              </p>
            )}
            {last && (
              <button type="button" onClick={onUndo} className={`inline-flex h-11 items-center gap-1.5 text-[13.5px] font-semibold ${muted}`}>
                <Undo2 size={15} /> Undo {monthName(last.month, "short")}
              </button>
            )}
          </div>

          {last && (
            <div className="mt-5 border-t border-[#111814]/10 pt-5 dark:border-[#eef1ec]/10">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
                {[
                  ["Payments made", plan.log.length],
                  ["Paid so far", fmt(paid)],
                  ["Of that, interest", fmt(interest)],
                  ["Debt left", fmt(owedOn(plan.debts))],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className={`text-[12.5px] ${muted}`}>{label}</dt>
                    <dd className={`font-mono-tech text-[16px] font-semibold tabular-nums ${ink}`}>{value}</dd>
                  </div>
                ))}
              </dl>
              <p className={`mt-3 text-[13px] leading-5 ${muted}`}>
                You owed {fmt(owedOn(plan.log[0].before))} when you started. If a statement shows a different balance, edit the debt and the plan
                adjusts.
              </p>
            </div>
          )}

          {result.months && (
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#111814]/10 pt-5 dark:border-[#eef1ec]/10">
              <label htmlFor="debt-reminder-day" className={`text-[13.5px] font-semibold ${ink}`}>Remind me on day</label>
              <select id="debt-reminder-day" value={day} onChange={(e) => setDay(Number(e.target.value))} className={`h-10 px-2 text-[14px] font-semibold ${field} ${ink}`}>
                {Array.from({ length: 28 }, (_, i) => (
                  <option key={i} value={i + 1}>{i + 1}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => download("debt-payment-reminder.ics", planCalendar(plan, result, day), "text/calendar")}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}
              >
                <CalendarPlus size={15} /> Add to my calendar
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
