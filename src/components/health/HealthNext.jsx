import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { inYears } from "@/components/plan/time";
import { computeFinancialHealth } from "@/engine/financialProfile";
import { fullMarks, nextStep } from "@/services/tools/healthPlan";
import { PARTS } from "./parts";

function advice(profile, health, changes, fmt) {
  const left = health.monthlySavings;
  const time = (amount) => (left > 0 ? `About ${inYears(Math.ceil(amount / left))} at the ${fmt(left)} you have left each month.` : "");
  const fund = profile.emergencyFundAmount;
  switch (nextStep(profile)) {
    case "shortfall":
      return {
        title: `Close a gap of ${fmt(-left)} a month`,
        text: "More goes out than comes in, so savings shrink or debt grows. Start with your three biggest costs: they move this faster than small cuts.",
        link: { to: "/learn/budgeting-basics", label: "Budgeting basics" },
      };
    case "firstMonth": {
      const need = profile.monthlyExpenses - fund;
      return {
        title: `Put ${fmt(need)} aside for emergencies`,
        text: `That gives you one month of spending in cash, so a surprise bill doesn't become a loan. ${time(need)}`,
        link: { to: "/emergency-fund-calculator", label: "Emergency fund calculator" },
      };
    }
    case "debt":
      return {
        title: "Bring your loan payments down",
        text: health.usesPayments
          ? `They take ${health.debtToIncome.toFixed(0)}% of your income. Clear the most expensive loan first, then use its payment on the next one.`
          : `You owe ${health.debtToIncome.toFixed(0)}% of a year's income. Clear the most expensive loan first, then use its payment on the next one.`,
        link: { to: "/debt-payoff-planner", label: "Plan it with the debt planner" },
      };
    case "fund":
      return {
        title: `Add ${fmt(changes.emergency.more)} to your emergency fund`,
        text: `You have ${health.emergencyMonths.toFixed(1)} months of spending in cash. Six is the aim. ${time(changes.emergency.more)}`,
        link: { to: "/financial-goal-planner", label: "Plan it with the goal planner" },
      };
    case "savings":
      return {
        title: `Free up ${fmt(changes.savings.less)} a month`,
        text: `You keep ${health.savingsRate.toFixed(0)}% of what you earn. Reaching 20% speeds up everything else. A pay rise is the easiest time: save it before you get used to it.`,
        link: { to: "/blog/build-wealth-on-an-average-salary", label: "How one ordinary earner did it" },
      };
    default:
      return {
        title: changes.netWorth ? "Put your savings to work" : "Keep it steady",
        text: changes.netWorth
          ? `Your base is solid. What moves the score now is wealth: ${fmt(changes.netWorth.more)} more takes you to 3 times a year's income.`
          : "All four parts are at or near full marks. Check again after any big change, such as a new job, a home or a child.",
        link: { to: "/investment-risk-analyzer", label: "See how much risk suits you" },
      };
  }
}

/** The one step that matters most now, then all four parts in figures. */
export default function HealthNext({ profile, last, fmt, step }) {
  const health = computeFinancialHealth(profile);
  const before = last && computeFinancialHealth(last);
  const next = advice(profile, health, fullMarks(profile, step), fmt);
  const now = {
    savings: `${health.savingsRate.toFixed(0)}% saved`,
    emergency: `${health.emergencyMonths.toFixed(1)} months`,
    debt: !(profile.totalLiabilities > 0) ? "No debt" : `${health.debtToIncome.toFixed(0)}% of ${health.usesPayments ? "income" : "a year's income"}`,
    netWorth: fmt(health.netWorth),
  };

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <p className={`text-[13px] font-bold ${green}`}>Do this next</p>
      <h2 className={`font-display mt-1 text-[22px] font-bold leading-tight tracking-[-0.01em] ${ink}`}>{next.title}</h2>
      <p className={`mt-2 text-[14.5px] leading-6 ${muted}`}>{next.text}</p>
      <Link to={next.link.to}
        className={`mt-3 inline-flex items-center gap-1.5 text-[14px] font-bold underline decoration-current/30 underline-offset-4 ${green}`}>
          {next.link.label} <ArrowRight size={15} />
      </Link>

      <h3 className={`mt-6 text-[14px] font-bold ${ink}`}>All four parts</h3>
      <ul className="mt-2.5 space-y-2">
        {health.breakdown.map((p, i) => {
          const moved = before ? p.score - before.breakdown[i].score : 0;
          return (
            <li key={p.key} className={`flex items-center gap-3 px-4 py-3 ${panel}`}>
              <span className="min-w-0 flex-1">
                <span className={`block text-[14px] font-semibold ${ink}`}>
                  {PARTS[p.key].name}: {now[p.key]}
                </span>
                <span className={`block text-[12.5px] leading-5 ${muted}`}>Full marks: {PARTS[p.key].full.toLowerCase()}</span>
              </span>
              <span className="text-right">
                <span className={`block font-mono-tech text-[15px] font-semibold tabular-nums ${ink}`}>{p.score}/25</span>
                {moved !== 0 && (
                  <span className={`block text-[12px] font-semibold ${moved > 0 ? green : "text-[#92580a] dark:text-[#f2c14e]"}`}>
                    {moved > 0 ? "+" : "−"}
                    {Math.abs(moved)}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
