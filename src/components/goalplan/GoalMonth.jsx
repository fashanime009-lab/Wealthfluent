import PlanMonth from "@/components/plan/PlanMonth";
import { costAt } from "@/services/tools/goalPlanEngine";
import { goalName, planCalendar } from "@/services/tools/goalPlan";

/** What to put towards each goal this month. */
export default function GoalMonth({ plan, result, goals, fmt, ...rest }) {
  const first = result.schedule[0];
  const total = Object.values(first.deposits).reduce((a, b) => a + b, 0);
  const paid = plan.log.reduce((sum, e) => sum + Object.values(e.deposits).reduce((a, b) => a + b, 0), 0);
  const waiting = goals.filter((g) => !(first.deposits[g.id] > 0.5) && result.reached[g.id] !== 0);

  return (
    <PlanMonth
      {...rest}
      plan={plan}
      verb="save"
      fmt={fmt}
      total={total}
      items={goals
        .filter((g) => first.deposits[g.id] > 0.5)
        .map((g) => {
          const after = first.balances[g.id];
          return {
            id: g.id,
            color: g.color,
            name: goalName(g),
            amount: first.deposits[g.id],
            note: result.reached[g.id] === 1 ? "This completes it" : `Takes it to ${Math.floor((after / costAt(g, g.due)) * 100)}%`,
          };
        })}
      extraNote={[
        waiting.length > 0 && `Nothing yet for ${waiting.map(goalName).join(", ")}. The money moves there as other goals fill up.`,
        first.spare > 0.5 && `${fmt(first.spare)} is left over this month.`,
      ]
        .filter(Boolean)
        .join(" ")}
      stats={[
        ["Months done", plan.log.length],
        ["Put in so far", fmt(paid)],
        ["Goals ready", `${goals.filter((g) => result.reached[g.id] === 0).length} of ${goals.length}`],
        ["Saved in total", fmt(goals.reduce((sum, g) => sum + g.saved, 0))],
      ]}
      statsNote="Ticking adds only what you put in, not growth. Now and then, edit a goal and update what's saved so far from your account."
      calendar={result.months > 0 ? (day) => planCalendar(plan, result, day) : null}
    />
  );
}
