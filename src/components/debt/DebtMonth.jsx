import PlanMonth from "@/components/plan/PlanMonth";
import { owedOn, planCalendar } from "@/services/tools/debtPlan";

/** What to pay on each debt this month. */
export default function DebtMonth({ plan, result, debts, fmt, ...rest }) {
  const first = result.schedule[0];
  const sum = (key) => plan.log.reduce((total, e) => total + e[key], 0);

  const noteFor = (d) => {
    if (first.balances[d.id] === 0) return "This clears it";
    const extra = first.payments[d.id] - d.minPayment;
    return extra > 0.5 ? `${fmt(d.minPayment)} plus ${fmt(extra)} extra` : "The usual payment";
  };

  return (
    <PlanMonth
      {...rest}
      plan={plan}
      verb="pay"
      fmt={fmt}
      total={Object.values(first.payments).reduce((a, b) => a + b, 0)}
      items={debts
        .filter((d) => first.payments[d.id] > 0)
        .map((d) => ({ id: d.id, color: d.color, name: d.name || "Unnamed debt", amount: first.payments[d.id], note: noteFor(d) }))}
      stats={[
        ["Payments made", plan.log.length],
        ["Paid so far", fmt(sum("paid"))],
        ["Of that, interest", fmt(sum("interest"))],
        ["Debt left", fmt(owedOn(plan.debts))],
      ]}
      statsNote={
        plan.log.length > 0 &&
        `You owed ${fmt(owedOn(plan.log[0].before))} when you started. If a statement shows a different balance, edit the debt and the plan adjusts.`
      }
      calendar={result.months ? (day) => planCalendar(plan, result, day) : null}
    />
  );
}
