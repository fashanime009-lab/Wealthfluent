import { useState } from "react";
import { Link } from "react-router-dom";
import BudgetStrip from "@/components/plan/BudgetStrip";
import { green, muted } from "@/components/plan/styles";
import { trackEvent } from "@/lib/analytics";
import { myBudget, saveInvesting } from "@/services/tools/budgetLink";
import { savePlan } from "@/services/tools/budgetPlan";

/** The SIP next to the visitor's own budget: use its amount, or send this one back. */
export default function SipBudget({ monthly, onUse, fmt }) {
  const [budget, setBudget] = useState(myBudget);
  const [before, setBefore] = useState(null);
  const [failed, setFailed] = useState(false);

  if (!budget) {
    return (
      <p className={`mt-4 text-[13.5px] leading-6 ${muted}`}>
        Not sure how much you can invest?{" "}
        <Link to="/budget-planner" className={`font-semibold underline decoration-current/30 underline-offset-4 ${green}`}>Work it out in the Budget Planner</Link>
      </p>
    );
  }

  const { investing, left, saved } = budget;
  const same = monthly === investing;
  const after = left + investing - monthly;
  const send = () => {
    const old = saveInvesting(monthly);
    setFailed(!old);
    if (!old) return;
    setBefore(old);
    setBudget(myBudget());
    trackEvent("sip_sent_to_budget");
  };
  const undo = () => {
    if (!savePlan(before)) return;
    setBefore(null);
    setBudget(myBudget());
  };

  const fits = after >= 0 ? `your budget would still have ${fmt(after)} a month left` : `your budget would be ${fmt(-after)} a month short`;
  const record = saved.months > 0 && `You've recorded ${fmt(saved.amount)} saved or invested over ${saved.months} month${saved.months === 1 ? "" : "s"}.`;
  const note = failed ? "That amount couldn't be saved in your budget. Change it in the Budget Planner instead." : [!same && monthly > 0 && `With ${fmt(monthly)} a month, ${fits}.`, record].filter(Boolean).join(" ");

  return (
    <BudgetStrip
      matched={same && investing > 0}
      title={
        same && before
          ? `Your budget now invests ${fmt(investing)} a month.`
          : same && investing > 0
            ? `This is what your budget invests: ${fmt(investing)} a month.`
            : investing > 0
              ? `Your budget invests ${fmt(investing)} a month.`
              : "Your budget has no investments yet."
      }
      note={note}
      actions={[
        !same && investing > 0 && { label: `Use ${fmt(investing)}`, onClick: () => onUse(investing) },
        !same && monthly > 0 && { label: `Put ${fmt(monthly)} in my budget`, onClick: send },
        same && before && { label: "Undo", onClick: undo },
        same && !before && { label: "Open my budget", to: "/budget-planner" },
      ].filter(Boolean)}
    />
  );
}
