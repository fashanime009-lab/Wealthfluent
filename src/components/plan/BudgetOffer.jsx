import { useState } from "react";
import { myBudget } from "@/services/tools/budgetLink";
import BudgetHint from "./BudgetHint";
import BudgetStrip from "./BudgetStrip";

/**
 * Offers a calculator the numbers it can take from the visitor's budget.
 *  - read(budget): those numbers by field name, {} when there are none
 *  - values: the calculator's numbers now
 *  - describe(budget): { title, note }
 */
export default function BudgetOffer({ read, values, describe, onUse, hint }) {
  const [budget] = useState(myBudget);
  if (!budget) return <BudgetHint>{hint}</BudgetHint>;
  const patch = read(budget);
  const keys = Object.keys(patch);
  if (!keys.length) return null;
  const matched = keys.every((key) => values[key] === patch[key]);
  const { title, note } = describe(budget);
  return (
    <BudgetStrip
      matched={matched}
      title={matched ? "This uses the numbers from your budget." : title}
      note={note}
      actions={matched ? [{ label: "Open my budget", to: "/budget-planner" }] : [{ label: "Use my budget numbers", onClick: () => onUse(patch) }]}
    />
  );
}
