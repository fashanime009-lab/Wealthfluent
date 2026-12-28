import { useId, useState } from "react";
import { Plus, X } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { card, field, green, ink, muted, panel } from "@/components/plan/styles";
import { INCOME_KINDS, MAX_INCOMES, incomeStats } from "@/services/tools/budgetPlan";
import { addMonths, monthName } from "@/services/tools/months";
import MonthYear from "./MonthYear";

const SHOWN = 6;

function AddIncome({ have, now, symbol, onAdd, onClose }) {
  const id = useId();
  const [month, setMonth] = useState(now);
  const [kind, setKind] = useState("salary");
  const [amount, setAmount] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const canRepeat = month < now && kind !== "bonus";
  // Every month from the one chosen until now, leaving any already recorded.
  const months = [month];
  if (canRepeat && repeat) for (let m = addMonths(month, 1); m <= now; m = addMonths(m, 1)) if (!have.some((i) => i.month === m && i.kind === kind)) months.push(m);
  const add = (value) => {
    onAdd(months.map((m) => ({ month: m, kind, amount: value })));
    setAmount(0);
    setRepeat(false);
  };
  return (
    <form
      className={`mt-4 space-y-3 p-4 ${panel}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (amount) add(amount);
      }}
    >
      <MonthYear value={month} onChange={setMonth} now={now} label="Income month" />
      <div>
        <label htmlFor={`${id}-kind`} className={`text-[13px] font-semibold ${ink}`}>From</label>
        <select id={`${id}-kind`} value={kind} onChange={(e) => setKind(e.target.value)} className={`mt-1.5 h-11 w-full px-2 text-[14px] font-semibold ${field} ${ink}`}>
          {Object.entries(INCOME_KINDS).map(([k, name]) => (
            <option key={k} value={k}>{name}</option>
          ))}
        </select>
      </div>
      <NumberBox label="Amount after tax" prefix={symbol} value={amount} onChange={setAmount} />
      {canRepeat && (
        <label className={`flex min-h-10 cursor-pointer items-center gap-2.5 text-[13.5px] ${ink}`}>
          <input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} className="h-4 w-4 accent-[#047857]" />
          The same every month until {monthName(now, "short")}
        </label>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <button type="submit" disabled={!amount} className="h-10 rounded-full bg-[#047857] px-5 text-[13.5px] font-bold text-white transition hover:bg-[#065f46] disabled:opacity-40">
          Add {months.length > 1 ? `${months.length} months` : monthName(month, "short")}
        </button>
        <button type="button" onClick={onClose} className={`h-10 px-1 text-[13px] font-semibold ${muted}`}>Done</button>
        {!amount && kind !== "bonus" && !repeat && (
          <button type="button" onClick={() => add(0)} className={`h-10 px-1 text-[13px] font-semibold ${green}`}>Nothing came in that month</button>
        )}
      </div>
    </form>
  );
}

/** The income a budget is built on: one figure, or worked out from recorded months. */
export default function Income({ plan, now, symbol, fmt, onPay, onPayFrom, onAdd, onRemove }) {
  const [adding, setAdding] = useState(false);
  const [all, setAll] = useState(false);
  const stats = incomeStats(plan, now);
  const from = stats ? plan.payFrom : "typed";
  const list = [...plan.incomes].sort((a, b) => b.month.localeCompare(a.month));
  const bonus = list.some((i) => i.kind === "bonus");
  const choices = [
    { id: "typed", label: "One amount" },
    { id: "lowest", label: "My lowest month" },
    { id: "average", label: "My average month" },
  ];

  return (
    <section className={`p-5 sm:p-6 ${card}`} aria-label="Income">
      {stats && (
        <fieldset className="mb-4">
          <legend className={`text-[13px] font-semibold ${ink}`}>Build my budget on</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {choices.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={from === c.id}
                onClick={() => onPayFrom(c.id)}
                className={`h-10 rounded-full px-4 text-[13px] font-semibold transition ${from === c.id ? "bg-[#047857] text-white" : `border border-[#111814]/12 hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {from === "typed" ? (
        <NumberBox label="Take-home pay a month" prefix={symbol} value={plan.pay} onChange={onPay} hint="What reaches your bank after tax." />
      ) : (
        <div aria-live="polite">
          <p className={`text-[13px] font-semibold ${ink}`}>Income a month</p>
          <p className={`font-mono-tech mt-1 text-[24px] font-semibold tabular-nums ${green}`}>{fmt(plan.pay)}</p>
        </div>
      )}
      {stats && (
        <p className={`mt-2 text-[12.5px] leading-5 ${muted}`}>
          From {stats.count} recorded month{stats.count === 1 ? "" : "s"} in the last 12, not counting this one unless it&apos;s the only one: lowest {fmt(stats.lowest)}, average{" "}
          {fmt(stats.average)}, best {fmt(stats.best)}.{stats.empty > 0 && ` The average counts ${stats.empty} with no income.`}
          {stats.withBonus > stats.average && ` With bonuses, the average is ${fmt(stats.withBonus)}.`}
        </p>
      )}
      {bonus && <p className={`mt-1.5 text-[12.5px] leading-5 ${muted}`}>Bonuses count in the month they arrive, but not in your monthly budget, because they aren&apos;t certain.</p>}

      {adding ? (
        <AddIncome have={plan.incomes} now={now} symbol={symbol} onAdd={onAdd} onClose={() => setAdding(false)} />
      ) : (
        plan.incomes.length < MAX_INCOMES && (
          <button type="button" onClick={() => setAdding(true)} className={`mt-4 inline-flex min-h-10 items-center gap-1 rounded-full bg-[#047857]/10 px-4 py-2 text-left text-[13.5px] font-bold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}>
            <Plus size={15} className="flex-none" /> {list.length ? "Add income for a month" : "My income changes, or I got a bonus"}
          </button>
        )
      )}

      {list.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {(all ? list : list.slice(0, SHOWN)).map((i) => (
            <li key={i.id} className={`flex items-center gap-2 py-1.5 pl-3.5 pr-1 ${panel}`}>
              <span className="min-w-0 flex-1">
                <span className={`block text-[13.5px] font-semibold ${ink}`}>{monthName(i.month, "short")}</span>
                <span className={`block text-[12px] ${muted}`}>{INCOME_KINDS[i.kind]}</span>
              </span>
              <span className={`font-mono-tech text-[14px] font-semibold tabular-nums ${ink}`}>{fmt(i.amount)}</span>
              <button type="button" onClick={() => onRemove(i.id)} aria-label={`Remove ${INCOME_KINDS[i.kind]}, ${monthName(i.month)}`} className={`grid h-9 w-9 flex-none place-items-center rounded-full ${muted}`}>
                <X size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {list.length > SHOWN && (
        <button type="button" onClick={() => setAll(!all)} className={`mt-2 h-9 text-[13px] font-semibold ${green}`}>
          {all ? "Show fewer" : `Show all ${list.length}`}
        </button>
      )}
    </section>
  );
}
