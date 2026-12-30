import { useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { nextColor } from "@/components/plan/colors";
import { card, field, green, ink, muted } from "@/components/plan/styles";
import { trackEvent } from "@/lib/analytics";
import { freeForGoals, myBudget } from "@/services/tools/budgetLink";
import { MAX_GOALS, deletePlan, emptyPlan, engineInputs, loadPlan, newGoal, savePlan } from "@/services/tools/goalPlan";
import { monthlyNeeded } from "@/services/tools/goalPlanEngine";
import { addMonths, thisMonth } from "@/services/tools/months";

/** Sends the goal to the Goal Planner, next to any goals already there. */
export default function AddToPlanner({ goal, needed }) {
  const [name, setName] = useState("");
  const [sent, setSent] = useState(null); // { id, fresh, own } once it's there
  const [failed, setFailed] = useState(null);

  const add = () => {
    const now = thisMonth();
    // Read again, in case the plan changed in another tab.
    const before = loadPlan(now);
    const plan = before ?? emptyPlan(now);
    if (plan.goals.length >= MAX_GOALS) return setFailed(`Your planner already has ${MAX_GOALS} goals.`);
    const added = {
      ...newGoal(now),
      id: `g_${Date.now()}`,
      name: name.trim() || "My goal",
      target: Math.round(goal.price),
      saved: Math.round(goal.saved),
      due: addMonths(now, goal.years * 12 - 1),
      rate: goal.rate,
      inflation: goal.inflation,
      color: nextColor(plan.goals),
    };
    // A plan that's already there keeps its own monthly amount. A new one
    // follows the budget, as the planner itself does, or takes what this goal needs.
    const budget = myBudget();
    const money = before ? {} : budget ? { monthly: Math.max(0, freeForGoals(budget)), follow: true } : { stepUp: goal.step };
    const next = { ...plan, ...money, goals: [...plan.goals, added] };
    // The planner saves at the end of each month, so it needs slightly more.
    if (!before && !budget) next.monthly = monthlyNeeded(engineInputs(next)) ?? Math.ceil(needed);
    if (!savePlan(next)) return setFailed("It couldn't be saved in this browser.");
    setFailed(null);
    trackEvent("goal_sip_sent_to_planner");
    return setSent({ id: added.id, fresh: !before, own: !before && !budget });
  };
  const undo = () => {
    const plan = loadPlan(thisMonth());
    const goals = plan?.goals.filter((g) => g.id !== sent.id) ?? [];
    if (sent.fresh && !goals.length) deletePlan();
    else if (plan) savePlan({ ...plan, goals });
    setSent(null);
  };

  return (
    <div className={`p-5 ${card}`}>
      {sent ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3">
          <p className={`flex items-center gap-2 text-[14px] font-semibold ${ink}`}>
            <Check size={17} className={green} aria-hidden="true" /> It&apos;s in your Goal Planner.
          </p>
          <span className="flex items-center gap-4 text-[13.5px] font-bold">
            <Link to="/financial-goal-planner" className={green}>Open the planner</Link>
            <button type="button" onClick={undo} className={`h-10 ${muted}`}>Undo</button>
          </span>
          {sent.own && <p className={`w-full text-[12.5px] leading-5 ${muted}`}>It asks for slightly more a month, because it saves at the end of each month and this page at the start.</p>}
        </div>
      ) : (
        <>
          <p className={`text-[14px] font-semibold ${ink}`}>Track this goal month by month</p>
          <form
            className="mt-2.5 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <input aria-label="Goal name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Name it, like House deposit" className={`h-11 min-w-0 flex-1 px-3 text-[14px] outline-none focus:ring-2 focus:ring-[#047857]/50 dark:focus:ring-[#34d399]/50 ${field} ${ink}`} />
            <button type="submit" className="h-11 flex-none rounded-full bg-[#047857] px-5 text-[13.5px] font-bold text-white transition hover:bg-[#065f46]">Add to planner</button>
          </form>
          <p role="status" className={`mt-2 text-[12.5px] leading-5 ${failed ? "text-[#b4371f] dark:text-[#f08a75]" : muted}`}>{failed ?? "Saved only in this browser."}</p>
        </>
      )}
    </div>
  );
}
