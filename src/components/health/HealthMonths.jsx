import { useState } from "react";
import { Link } from "react-router-dom";
import YearSplit from "@/components/budget/YearSplit";
import { card, green, ink, muted } from "@/components/plan/styles";
import { loadPlan, sumUp } from "@/services/tools/budgetPlan";
import { yearStart } from "@/services/tools/financialYear";

/** Money in and out for each month, from the visitor's budget. */
export default function HealthMonths({ now, currency, fmt }) {
  const [plan] = useState(() => loadPlan(now));
  const link = `font-semibold underline decoration-current/30 underline-offset-4 ${green}`;
  if (!plan || !(plan.pay > 0)) {
    return (
      <p className={`mt-6 px-5 py-4 text-[14px] leading-6 ${card} ${muted}`}>
        Want money in and out month by month? <Link to="/budget-planner" className={link}>Record your months in the Budget Planner</Link>, and they show up here.
      </p>
    );
  }
  const { totals, left } = sumUp(plan);
  const empty = !plan.log.length && !plan.incomes.length;
  return (
    <section aria-labelledby="health-months" className={`mt-6 p-5 sm:p-7 ${card}`}>
      <h2 id="health-months" className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Money in and out, month by month</h2>
      <p className={`mb-4 mt-1 max-w-[70ch] text-[13.5px] leading-6 ${muted}`}>
        {empty ? "This is your budget's usual month. Record what really came in and went out, and each month shows up here. " : "From the months you've recorded. "}
        <Link to="/budget-planner" className={link}>{empty ? "Record a month" : "Add or change a month"}</Link>
      </p>
      <YearSplit plan={plan} now={now} start={yearStart(currency)} usual={{ income: plan.pay, need: totals.need, want: totals.want, saved: totals.save, left }} out fmt={fmt} />
    </section>
  );
}
