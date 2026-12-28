import { Link } from "react-router-dom";
import Balance from "@/components/budget/Balance";
import { card, green, ink, muted } from "@/components/plan/styles";
import { freeForGoals } from "@/services/tools/budgetLink";

const button = "min-h-10 rounded-full bg-[#047857] px-5 py-2 text-[13.5px] font-bold text-white transition hover:bg-[#065f46]";
const link = `font-semibold underline decoration-current/30 underline-offset-4 ${green}`;

/** What the visitor's budget really has for goals, or how far short it is. */
export default function FreeForGoals({ budget, debts, following, monthly, onUse, fmt }) {
  const free = freeForGoals(budget);
  const owed = debts.reduce((sum, d) => sum + d.balance, 0);
  const paying = debts.reduce((sum, d) => sum + d.minPayment, 0);
  const costly = debts.filter((d) => d.balance > 0 && d.rate >= 15);
  const rows = [
    ["Money in", budget.income],
    ["Needs", -budget.needs],
    ["Wants", -budget.wants],
    budget.extraDebt > 0 && ["Extra debt payments", -budget.extraDebt],
  ].filter(Boolean);

  return (
    <section aria-label="From your budget" className={`mt-4 p-5 sm:p-6 ${card}`}>
      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 md:gap-8">
        <div>
          <p className={`text-[13px] font-semibold ${muted}`}>Your budget has for goals, each month</p>
          <Balance value={free} fmt={fmt} className="mt-1 block text-[30px]" />
          <p className={`mt-2 text-[13.5px] leading-6 ${muted}`}>
            {free < 0
              ? "Your budget spends more than comes in, so nothing is free for goals yet. Close that gap first."
              : free < 0.5
                ? "Your budget uses everything that comes in, so nothing is free for goals yet."
                : following
                  ? "This plan uses that amount, and follows your budget when it changes."
                  : `This plan uses ${fmt(monthly)} instead.`}
            {free >= 0.5 && budget.investing > 0 && ` It includes ${fmt(budget.investing)} you invest.`}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            {free >= 0.5 && !following && <button type="button" onClick={onUse} className={button}>Use {fmt(free)}</button>}
            <Link to="/budget-planner" className={`text-[13.5px] ${link}`}>{free < 0.5 ? "Fix it in my budget" : "Open my budget"}</Link>
          </div>
        </div>
        <div>
          <dl className="space-y-1.5">
            {rows.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-4 text-[14px]">
                <dt className={muted}>{name}</dt>
                <dd className={`font-mono-tech tabular-nums ${ink}`}>{value < 0 ? "−" : ""}{fmt(Math.abs(value))}</dd>
              </div>
            ))}
          </dl>
          {(owed > 0 || paying > 0) && (
            <p className={`mt-3 border-t border-[#111814]/10 pt-3 text-[13.5px] leading-6 dark:border-[#eef1ec]/10 ${ink}`}>
              {owed > 0 ? <>You also owe <strong className="text-[#b42318] dark:text-[#ff8a73]">{fmt(owed)}</strong> on loans, and pay {fmt(paying)} a month.</> : <>You pay {fmt(paying)} a month on loans.</>}{" "}
              {costly.length > 0 && `${costly[0].name || "One loan"} costs ${costly[0].rate}% a year, more than savings usually earn. Clearing it first usually comes out ahead. `}
              <Link to="/debt-payoff-planner" className={link}>See my debts</Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
