import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { firePatch, freeForGoals, lumpsOf, readBudget, retirementPatch } from "@/services/tools/budgetLink";

/** Where this budget's numbers go next. */
export default function BudgetNext({ plan, now, isExample, currency, fmt }) {
  const budget = readBudget(plan);
  if (!budget) return null;
  const { investing, loans, owed, worth } = budget;
  const free = freeForGoals(budget);
  const { bonus, spare } = lumpsOf(plan, now);
  const lump = bonus?.amount ?? spare?.amount;
  const carry = (values) => ({ prefill: { currency, values } });
  const links = [
    { to: "/money-calendar", name: "Money Calendar", title: "See what you can spend until payday", text: "Your pay, needs, wants and savings are there. Add the dates." },
    {
      to: "/financial-goal-planner",
      name: "Goal Planner",
      title: free > 0 ? `Give ${fmt(free)} a month a goal` : "See what's free for goals",
      text: "See the month each goal is ready.",
    },
    (loans > 0 || owed > 0) && {
      to: "/debt-payoff-planner",
      name: "Debt Payoff Planner",
      title: owed > 0 ? `See when you clear ${fmt(owed)}` : "See when you're debt-free",
      text: owed > 0 ? "Your loans are already there." : "Your loans are there. Add what you still owe.",
    },
    {
      to: "/sip-calculator",
      state: investing > 0 ? carry({ sip: { monthly: investing } }) : undefined,
      name: "SIP Calculator",
      title: investing > 0 ? `See what ${fmt(investing)} a month becomes` : "See what investing monthly becomes",
      text: "Try another amount and send it back here.",
    },
    { to: "/retirement-calculator", state: carry({ retirement: retirementPatch(budget) }), name: "Retirement Calculator", title: "See if your money lasts", text: "With what you invest and spend now." },
    { to: "/fire-calculator", state: carry({ fire: firePatch(budget) }), name: "FIRE Calculator", title: "Find the age work becomes optional", text: "With what you invest and spend now." },
    lump > 0 && {
      to: "/lumpsum-calculator",
      state: carry({ lumpsum: { principal: lump } }),
      name: "Lumpsum Calculator",
      title: `See what ${fmt(lump)} becomes`,
      text: bonus ? "Your latest bonus, invested once." : "What you had left over, invested once.",
    },
    { to: "/financial-health-checkup", name: "Health Checkup", title: "Get your score out of 100", text: "Filled in from here, with every month you've recorded." },
    { to: "/investment-risk-analyzer", name: "Risk Analyzer", title: worth > 0 ? `Put your ${fmt(worth)} through a crash` : "Put your investments through a crash", text: worth > 0 ? "Your investments are already there." : "Your investments are there. Add what they're worth." },
  ].filter(Boolean);
  return (
    <section className={`p-5 sm:p-7 ${card}`} aria-labelledby="budget-next">
      <h2 id="budget-next" className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Use this budget in your other plans</h2>
      <p className={`mt-1 max-w-[70ch] text-[13.5px] leading-6 ${muted}`}>
        {isExample ? "Once you start your own budget, its numbers show up in these tools, so you don't type them twice." : "Your numbers are already in these tools, so you don't type them twice."}
      </p>
      <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} state={l.state} className={`group flex h-full items-center gap-3 px-4 py-3.5 ${panel}`}>
              <span className="min-w-0 flex-1">
                <span className={`block text-[12.5px] font-semibold ${green}`}>{l.name}</span>
                <span className={`mt-0.5 block text-[14.5px] font-semibold ${ink}`}>{l.title}</span>
                <span className={`mt-0.5 block text-[13px] leading-5 ${muted}`}>{l.text}</span>
              </span>
              <ArrowRight size={16} className={`flex-none transition group-hover:translate-x-0.5 ${green}`} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
