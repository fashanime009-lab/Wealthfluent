import { useState } from "react";
import { X } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { KINDS, balanceOf, incomeIn, logMonth, plannedFor, ruleOf, yearsOf } from "@/services/tools/budgetPlan";
import { addMonths, monthName } from "@/services/tools/months";
import Balance from "./Balance";
import MonthYear from "./MonthYear";
import { KIND } from "./kinds";

function words(kind, value, byRule) {
  if (Math.abs(value) < 0.5) return byRule ? "on target" : "exactly on plan";
  if (kind === "save") return `${value > 0 ? "more" : "less"} than ${byRule ? "the target" : "planned"}`;
  return value > 0 ? "left" : "overspent";
}

function Result({ kind, spent, planned, byRule, value, target, fmt }) {
  const full = Math.max(spent, planned, 1);
  return (
    <li className={`px-4 py-3.5 ${panel}`}>
      <div className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className={`flex items-center gap-2 text-[14.5px] font-semibold ${ink}`}>
            <span className="h-2.5 w-2.5 flex-none rounded-[3px]" style={{ backgroundColor: KIND[kind].color }} />
            {KIND[kind].name}
          </span>
          <span className={`mt-0.5 block text-[12.5px] leading-5 ${muted}`}>
            {fmt(spent)} of {fmt(planned)} {byRule ? "target" : "planned"}
          </span>
        </span>
        <span className="text-right">
          <Balance value={value} fmt={fmt} className="block text-[18px]" />
          <span className={`block text-[12px] ${muted}`}>{words(kind, value, byRule)}</span>
        </span>
      </div>
      <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10" aria-hidden="true">
        <span className="block h-full rounded-full" style={{ width: `${(spent / full) * 100}%`, backgroundColor: KIND[kind].color }} />
      </span>
      {!byRule && <span className={`mt-1.5 block text-[12px] ${muted}`}>{target}</span>}
    </li>
  );
}

function History({ plan, month, onPick, onSave, fmt }) {
  const years = yearsOf(plan);
  if (!years.length) return null;
  return (
    <div className="mt-6 border-t border-[#111814]/10 pt-5 dark:border-[#eef1ec]/10">
      <h3 className={`text-[15px] font-bold ${ink}`}>Your months</h3>
      <div className="mt-3 space-y-2">
        {years.map((y, i) => (
          <details key={y.year} open={i === 0} className={`px-4 py-3 ${panel}`}>
            <summary className={`cursor-pointer text-[14px] font-semibold ${ink}`}>
              {y.year}
              <span className={`ml-2 text-[12.5px] font-normal ${muted}`}>
                {fmt(y.income)} in{y.left !== null && `, ${fmt(y.saved)} saved`}
              </span>
            </summary>
            <ul className="mt-2 divide-y divide-[#111814]/8 dark:divide-[#eef1ec]/10">
              {y.months.map((m) => (
                <li key={m.month} className="flex items-center gap-2 py-1">
                  <button type="button" onClick={() => onPick(m.month)} aria-current={m.month === month} className="min-h-11 min-w-0 flex-1 text-left">
                    <span className={`block text-[13.5px] font-semibold ${m.month === month ? green : ink}`}>{monthName(m.month)}</span>
                    <span className={`block text-[12px] ${muted}`}>
                      {fmt(m.income)} in{m.spent ? `, ${fmt(m.spent.need + m.spent.want)} spent, ${fmt(m.spent.save)} saved` : ". Add what you spent"}
                    </span>
                  </button>
                  {m.spent && (
                    <>
                      <Balance value={m.left} fmt={fmt} className="text-[14px]" />
                      <button type="button" onClick={() => onSave({ ...plan, log: plan.log.filter((e) => e.month !== m.month) })} aria-label={`Remove spending for ${monthName(m.month)}`} className={`grid h-9 w-9 flex-none place-items-center rounded-full ${muted}`}>
                        <X size={15} />
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}

/** How a month really went: what's left of each part, and of the month's income. */
export default function MonthCheck({ plan, now, isExample, symbol, fmt, onSave, onStart }) {
  const [month, setMonth] = useState(() => addMonths(now, -1));
  const [draft, setDraft] = useState({});
  const saved = plan.log.find((e) => e.month === month);
  const spent = Object.fromEntries(KINDS.map((k) => [k, draft[k] ?? saved?.spent[k] ?? 0]));
  const { amounts: planned, byRule } = plannedFor(plan, month, now);
  const income = incomeIn(plan, month);
  const balance = balanceOf({ income: income.amount, spent, planned });
  const filled = KINDS.some((k) => spent[k] > 0);
  const changed = KINDS.some((k) => k in draft && draft[k] !== saved?.spent[k]);
  const rule = ruleOf(plan);
  const pick = (m) => {
    setMonth(m);
    setDraft({});
  };

  // From the list at the bottom, back up to that month's form.
  const reopen = (m) => {
    pick(m);
    document.getElementById("month-balance")?.scrollIntoView({ block: "start" });
  };

  return (
    <section className={`p-5 sm:p-7 ${card}`} aria-labelledby="month-balance">
      <h2 id="month-balance" className={`scroll-mt-24 font-display text-[22px] font-bold tracking-[-0.01em] ${ink}`}>What&apos;s left at the end of the month</h2>
      <p className={`mt-1 max-w-[64ch] text-[13.5px] leading-6 ${muted}`}>
        Add up what you really spent and saved from your bank app. Green is money left, red is overspent.
      </p>

      <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          {isExample ? (
            <div className={`p-4 ${panel}`}>
              <p className={`text-[14px] leading-6 ${ink}`}>
                <strong>Example: {monthName(month)}.</strong> With your own budget, you can fill in any month from the last 50 years.
              </p>
              <button type="button" onClick={onStart} className="mt-3 h-11 rounded-full bg-[#047857] px-6 text-[14px] font-bold text-white transition hover:bg-[#065f46]">
                Start my own budget
              </button>
            </div>
          ) : (
            <>
              <MonthYear value={month} onChange={pick} now={now} label="Month to check" />
              <p className={`mt-3 text-[13px] leading-5 ${muted}`}>
                Income: <strong className={ink}>{fmt(income.amount)}</strong>
                {income.usual ? ". This is your usual amount. If that month was different, add it under Income at the top." : ", from what you recorded."}
              </p>
              <div className="mt-4 space-y-3">
                {KINDS.map((k) => (
                  <NumberBox
                    key={`${month}-${k}`}
                    label={k === "save" ? "Saved" : `Spent on ${KIND[k].name.toLowerCase()}`}
                    prefix={symbol}
                    value={spent[k]}
                    onChange={(v) => setDraft((d) => ({ ...d, [k]: v }))}
                  />
                ))}
              </div>
              <button
                type="button"
                disabled={!filled || (saved && !changed)}
                onClick={() => {
                  onSave(logMonth(plan, month, spent, now));
                  setDraft({});
                }}
                className="mt-4 h-11 rounded-full bg-[#047857] px-6 text-[14px] font-bold text-white transition hover:bg-[#065f46] disabled:opacity-40"
              >
                {saved ? (changed ? "Update" : "Saved") : "Save"} {monthName(month)}
              </button>
            </>
          )}
        </div>

        {filled ? (
          <div aria-live="polite">
            {byRule && <p className={`mb-3 text-[13px] leading-5 ${muted}`}>This was over a year ago, so it&apos;s compared with {rule.label} of that month&apos;s income, not with today&apos;s budget.</p>}
            <ul className="space-y-2">
              {KINDS.map((k) => (
                <Result key={k} kind={k} spent={spent[k]} planned={planned[k]} byRule={byRule} value={balance[k]} target={`${rule.label} target: ${fmt((income.amount * rule[k]) / 100)}`} fmt={fmt} />
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#111814]/12 px-4 py-4 dark:border-[#eef1ec]/15">
              <span>
                <span className={`block text-[15px] font-bold ${ink}`}>{balance.left < -0.5 ? "Spent more than came in" : "Left over"}</span>
                <span className={`block text-[12.5px] leading-5 ${muted}`}>
                  {fmt(income.amount)} in, {fmt(income.amount - balance.left)} spent or saved
                </span>
              </span>
              <Balance value={balance.left} fmt={fmt} className="text-[24px]" />
            </div>
          </div>
        ) : (
          <p className={`p-5 text-[14px] leading-6 ${panel} ${muted}`}>Fill in the three amounts, and your balance for {monthName(month)} shows up here.</p>
        )}
      </div>
      {!isExample && <History plan={plan} month={month} onPick={reopen} onSave={onSave} fmt={fmt} />}
    </section>
  );
}
