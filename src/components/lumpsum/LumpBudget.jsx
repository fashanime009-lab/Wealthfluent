import { useState } from "react";
import BudgetHint from "@/components/plan/BudgetHint";
import BudgetStrip from "@/components/plan/BudgetStrip";
import { myLumps } from "@/services/tools/budgetLink";
import { monthName } from "@/services/tools/months";

/** One-off money the visitor's budget knows about: a bonus, or what was left over. */
export default function LumpBudget({ amount, onUse, fmt }) {
  const [{ bonus, spare }] = useState(myLumps);
  if (!bonus && !spare) return <BudgetHint label="Add it to your budget">Investing a bonus? See how much of it is left after the month&apos;s bills.</BudgetHint>;

  const over = spare && `over ${spare.months} recorded month${spare.months === 1 ? "" : "s"} in the last year`;
  const title =
    bonus && amount === bonus.amount
      ? `This is your ${monthName(bonus.month)} bonus.`
      : spare && amount === spare.amount
        ? `This is what you had left ${over}.`
        : bonus
          ? `You recorded a ${fmt(bonus.amount)} bonus in ${monthName(bonus.month)}.`
          : `You had ${fmt(spare.amount)} left ${over}.`;
  return (
    <BudgetStrip
      matched={amount === bonus?.amount || amount === spare?.amount}
      title={title}
      note={[bonus && spare && amount !== spare.amount && `After spending and saving, you had ${fmt(spare.amount)} left ${over}.`, "Fill your emergency fund before you invest it."].filter(Boolean).join(" ")}
      actions={[
        bonus && amount !== bonus.amount && { label: `Use the ${fmt(bonus.amount)} bonus`, onClick: () => onUse(bonus.amount) },
        spare && amount !== spare.amount && spare.amount !== bonus?.amount && { label: `Use the ${fmt(spare.amount)} left`, onClick: () => onUse(spare.amount) },
      ].filter(Boolean)}
    />
  );
}
