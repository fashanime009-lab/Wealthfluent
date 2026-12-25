import { useId, useState } from "react";
import { X } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { card, field, green, ink, muted, panel } from "@/components/plan/styles";
import { KINDS, logMonth, sumUp } from "@/services/tools/budgetPlan";
import { addMonths, monthName } from "@/services/tools/months";
import { KIND } from "./kinds";

// The one thing worth knowing about a month: where it left the plan most.
function verdict(entry, fmt) {
  const over = ["need", "want"].map((k) => ({ k, by: entry.spent[k] - entry.planned[k] })).sort((a, b) => b.by - a.by)[0];
  if (over.by >= 1) return `${KIND[over.k].name} went ${fmt(over.by)} over plan`;
  const short = entry.planned.save - entry.spent.save;
  return short >= 1 ? `Saved ${fmt(short)} less than planned` : "Went to plan";
}

/** How a month really went, against the plan, and the months before it. */
export default function MonthCheck({ plan, now, isExample, symbol, fmt, onSave, onStart }) {
  const id = useId();
  const months = [addMonths(now, -1), now];
  const [month, setMonth] = useState(months[0]);
  const [draft, setDraft] = useState({});
  const saved = plan.log.find((e) => e.month === month);
  const planned = sumUp(plan).totals;
  const value = (k) => draft[k] ?? saved?.spent[k] ?? 0;
  const ready = KINDS.some((k) => value(k) > 0);

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>How did the month really go?</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>Fifteen minutes with your bank app, once a month. Add up the three totals and see where the plan slipped.</p>

      {isExample ? (
        <button type="button" onClick={onStart} className="mt-5 h-11 rounded-full bg-[#047857] px-6 text-[14px] font-bold text-white transition hover:bg-[#065f46]">
          Start my own budget
        </button>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label htmlFor={`${id}-month`} className={`text-[13.5px] font-semibold ${ink}`}>Month</label>
            <select
              id={`${id}-month`}
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                setDraft({});
              }}
              className={`h-10 px-2 text-[14px] font-semibold ${field} ${ink}`}
            >
              {months.map((m) => (
                <option key={m} value={m}>{monthName(m)}</option>
              ))}
            </select>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">
            {KINDS.map((k) => (
              <NumberBox
                key={k}
                label={k === "save" ? "Saved" : `Spent on ${KIND[k].name.toLowerCase()}`}
                prefix={symbol}
                value={value(k)}
                onChange={(v) => setDraft((d) => ({ ...d, [k]: v }))}
                hint={`Plan: ${fmt(planned[k])}`}
              />
            ))}
          </div>
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              onSave(logMonth(plan, month, Object.fromEntries(KINDS.map((k) => [k, value(k)]))));
              setDraft({});
            }}
            className="mt-4 h-11 rounded-full bg-[#047857] px-6 text-[14px] font-bold text-white transition hover:bg-[#065f46] disabled:opacity-40"
          >
            {saved ? "Update" : "Save"} {monthName(month)}
          </button>
        </>
      )}

      {plan.log.length > 0 && (
        <ul className="mt-5 space-y-2 border-t border-[#111814]/10 pt-5 dark:border-[#eef1ec]/10">
          {plan.log.map((e) => {
            const total = KINDS.reduce((sum, k) => sum + e.spent[k], 0);
            return (
              <li key={e.month} className={`px-4 py-3 ${panel}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className={`text-[14px] font-semibold ${ink}`}>{monthName(e.month)}</span>
                  <span className="flex items-center gap-2">
                    {e.pay > 0 && <span className={`font-mono-tech text-[13.5px] font-semibold tabular-nums ${green}`}>Saved {Math.round((e.spent.save / e.pay) * 100)}%</span>}
                    <button type="button" onClick={() => onSave({ ...plan, log: plan.log.filter((o) => o.month !== e.month) })} aria-label={`Remove ${monthName(e.month)}`} className={`grid h-8 w-8 place-items-center rounded-full ${muted}`}>
                      <X size={15} />
                    </button>
                  </span>
                </div>
                {total > 0 && (
                  <div className="mt-1.5 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
                    {KINDS.map((k) => (
                      <span key={k} style={{ width: `${(e.spent[k] / total) * 100}%`, backgroundColor: KIND[k].color }} />
                    ))}
                  </div>
                )}
                <p className={`mt-1.5 text-[12.5px] ${muted}`}>{verdict(e, fmt)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
