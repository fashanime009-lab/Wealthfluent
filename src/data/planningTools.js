import { CalendarDays, Gauge, HeartPulse, PiggyBank, Target, Wallet } from "lucide-react";
import { BUDGET, DEBTS, DEBT_EXTRA, GOAL_BUDGET, GOALS, HEALTH_PROFILE, RISK_TEST } from "@/data/toolExamples";
import { computeFinancialHealth } from "@/engine/financialProfile";
import { examplePlan as exampleBudget, percent, sumUp } from "@/services/tools/budgetPlan";
import { compareDebtStrategies } from "@/services/tools/debtPayoffStrategy";
import { planGoals } from "@/services/tools/goalPlanEngine";
import { examplePlan as exampleCalendar, sumUp as sumCalendar } from "@/services/tools/moneyCalendar";
import { LEVELS, limits } from "@/services/tools/riskPlan";

// The planning tools, for the Tools page and the home page. Every
// example is worked out by the tool it links to, from the numbers in
// data/toolExamples.js. Nothing here is typed in by hand.
export const HEALTH = computeFinancialHealth(HEALTH_PROFILE);
const WEAKEST = HEALTH.breakdown.reduce((low, part) => (part.score < low.score ? part : low));

const SPLIT = sumUp(exampleBudget("INR"));
const splitBar = (label, kind, aim, good) => ({ label: `${label}, aim for ${aim}%`, pct: SPLIT.shares[kind], value: `${percent(SPLIT.shares[kind])} of pay`, good });

const WITH_EXTRA = compareDebtStrategies({ debts: DEBTS, extraMonthly: DEBT_EXTRA }).avalanche;
const MINIMUM_ONLY = compareDebtStrategies({ debts: DEBTS, extraMonthly: 0 }).avalanche;

const PLAN = planGoals({ goals: GOALS.map((g) => ({ ...g, due: g.months, rate: 5 })), monthly: GOAL_BUDGET });

const RISK = limits(RISK_TEST.answers, null);
const riskBar = (label, level, good) => ({ label, pct: LEVELS[level].mix.shares, value: `${LEVELS[level].mix.shares}% in shares`, good });

// Any month gives the same amounts, so this one keeps the wording fixed.
const YEAR = sumCalendar(exampleCalendar("INR", "2027-01"), "2027-01", 1);
const yearBar = (label, amount, fmt, good) => ({ label, pct: (amount / YEAR.heaviest.out) * 100, value: fmt(amount), good });

export const PLANNING_TOOLS = [
  {
    path: "/financial-health-checkup",
    Icon: HeartPulse,
    chip: "Check my finances",
    title: "Financial Health Checkup",
    desc: "One score out of 100, the step to take next, and a record of how it moves each time you check.",
    setup: (fmt) => `${fmt(HEALTH_PROFILE.monthlyIncome)} a month coming in, ${fmt(HEALTH_PROFILE.monthlyExpenses)} going out`,
    bars: () => HEALTH.breakdown.map((p) => ({ label: p.label, pct: (p.score / p.max) * 100, value: `${p.score}/${p.max}` })),
    result: () => `${HEALTH.score} out of 100. ${WEAKEST.label} is the weakest part.`,
  },
  {
    path: "/budget-planner",
    Icon: Wallet,
    chip: "Make a budget",
    title: "50/30/20 Budget Planner",
    desc: "Your pay and your bills as needs, wants and savings, and what to do with the money on payday.",
    setup: (fmt) => `${fmt(BUDGET.pay)} a month of take-home pay, ${fmt(SPLIT.used)} of it already planned`,
    bars: () => [splitBar("Needs", "need", 50, false), splitBar("Wants", "want", 30, true), splitBar("Savings", "save", 20, false)],
    result: (fmt) => `${fmt(SPLIT.targets.save - SPLIT.totals.save)} a month short of saving 20%.`,
  },
  {
    path: "/money-calendar",
    Icon: CalendarDays,
    chip: "See my year",
    title: "Money Calendar",
    desc: "Every bill and payday on its date, what's free to spend until payday, and the day your account gets tight.",
    setup: (fmt) => `${fmt(YEAR.pay)} a month coming in, with insurance and a holiday to pay for this year`,
    bars: (fmt) => [
      yearBar("A usual month", YEAR.usual, fmt, true),
      yearBar("The heaviest month", YEAR.heaviest.out, fmt, false),
      yearBar("Every month, if you set money aside", YEAR.spread, fmt, true),
    ],
    result: (fmt) => `Set aside ${fmt(YEAR.aside.monthly)} a month and no month is a surprise.`,
  },
  {
    path: "/debt-payoff-planner",
    Icon: PiggyBank,
    chip: "Clear my debts",
    title: "Debt Payoff Strategy Planner",
    desc: "Every debt you carry, worked through month by month: smallest first, or highest interest first.",
    setup: (fmt) => `${fmt(DEBTS[0].balance)} on a card at ${DEBTS[0].rate}% and a ${fmt(DEBTS[1].balance)} loan at ${DEBTS[1].rate}%`,
    bars: (fmt) => [
      { label: "Time to clear, no extra", pct: 100, value: `${MINIMUM_ONLY.months} months`, good: false },
      { label: `Time with ${fmt(DEBT_EXTRA)} extra a month`, pct: (WITH_EXTRA.months / MINIMUM_ONLY.months) * 100, value: `${WITH_EXTRA.months} months`, good: true },
      { label: "Interest, no extra", pct: 100, value: fmt(MINIMUM_ONLY.totalInterest), good: false },
      { label: "Interest with the extra", pct: (WITH_EXTRA.totalInterest / MINIMUM_ONLY.totalInterest) * 100, value: fmt(WITH_EXTRA.totalInterest), good: true },
    ],
    result: (fmt) => `The extra saves ${fmt(MINIMUM_ONLY.totalInterest - WITH_EXTRA.totalInterest)} in interest.`,
  },
  {
    path: "/financial-goal-planner",
    Icon: Target,
    chip: "Plan several goals",
    title: "Financial Goal Planner",
    desc: "All your goals and one monthly amount: what to save for each, month by month, and when each one is ready.",
    setup: (fmt) => `${fmt(GOAL_BUDGET)} a month for three goals due in a year, each already started`,
    bars: () => GOALS.map((g) => ({ label: `${g.name}, ready in`, pct: (PLAN.reached[g.id] / PLAN.months) * 100, value: `${PLAN.reached[g.id]} months`, good: PLAN.onTime.includes(g.id) })),
    result: () => `${PLAN.onTime.length} of ${GOALS.length} goals ready on time, and a date for the other.`,
  },
  {
    path: "/investment-risk-analyzer",
    Icon: Gauge,
    chip: "Find my risk level",
    title: "Investment Risk Analyzer",
    desc: "Play through a real market crash with your own amount, then see the most it makes sense to hold in shares.",
    setup: () => "Money needed in 10 to 15 years, 1 to 3 months of cash, and calm in the crash test",
    bars: () => [
      riskBar("Your time allows", RISK.time, true),
      riskBar("Your finances allow", RISK.money, false),
      riskBar("Your nerve allows", RISK.nerve, true),
    ],
    result: () => `Up to ${LEVELS[RISK.final].mix.shares}% in shares: the lowest limit decides.`,
  },
];
