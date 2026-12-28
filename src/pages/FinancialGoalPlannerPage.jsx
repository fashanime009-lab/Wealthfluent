import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, calculatorSchema, faqSchema } from "@/components/seo/schema";
import CalcSection from "@/components/calculators/CalcSection";
import SliderField from "@/components/calculators/SliderField";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";
import GoalDates from "@/components/goalplan/GoalDates";
import GoalList from "@/components/goalplan/GoalList";
import GoalMonth from "@/components/goalplan/GoalMonth";
import GoalOrder from "@/components/goalplan/GoalOrder";
import GoalStage from "@/components/goalplan/GoalStage";
import LumpField from "@/components/plan/LumpField";
import FreeForGoals from "@/components/goals/FreeForGoals";
import PlanBanner from "@/components/plan/PlanBanner";
import PlanLevers from "@/components/plan/PlanLevers";
import PlanTable from "@/components/plan/PlanTable";
import { nextColor } from "@/components/plan/colors";
import { card, green, ink, muted } from "@/components/plan/styles";
import { inYears } from "@/components/plan/time";
import { currencies } from "@/data/currencies";
import { GOALS, GOAL_BUDGET } from "@/data/toolExamples";
import { useSettings } from "@/context/SettingsContext";
import { myDebts } from "@/services/tools/budgetDebts";
import { freeForGoals, myBudget } from "@/services/tools/budgetLink";
import { affordableTarget, monthlyNeeded, planGoals } from "@/services/tools/goalPlanEngine";
import {
  deletePlan,
  emptyPlan,
  engineInputs,
  examplePlan,
  goalName,
  importGoals,
  importable,
  loadPlan,
  markSaved,
  newGoal,
  planCsv,
  run,
  savePlan,
  syncLinked,
  undoSaved,
} from "@/services/tools/goalPlan";
import { addMonths, monthName, thisMonth } from "@/services/tools/months";
import { trackEvent } from "@/lib/analytics";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";

const FAQ_ITEMS = [
  {
    q: "How does the planner split my money between goals?",
    a: "Each month, every goal gets the amount it needs to be ready by its date, starting with the soonest. When a goal is reached, its money moves on to the others. If the dates can't all be met, the planner keeps the most important ones it can and tells you when the rest will be ready.",
  },
  {
    q: "How much of my income can I put towards goals?",
    a: "Take your monthly income and subtract your needs, your wants and any extra loan payments. What remains is what's free for goals. If it's below zero, you're spending more than you earn, so close that gap first. If you've saved a budget here, the planner works this out for you.",
  },
  {
    q: "Why not just fund my most important goal first?",
    a: "You can: choose \"Most important first\". But one expensive goal can take all the money while smaller goals miss dates they could have made. The planner shows both ways side by side, so you can see what each one costs you.",
  },
  {
    q: "What growth rate should I use for each goal?",
    a: "Match it to the time left. For goals within about three years, use what a savings account or deposit pays, because there isn't time to recover from a market fall. Higher rates only make sense for goals many years away, and they're never guaranteed. A higher rate lowers the amount the planner asks for, so don't pick one your savings can't realistically earn.",
  },
  {
    q: "Is my data saved or shared?",
    a: "Your plan is saved only in this browser, on this device. It isn't sent to FINAIW or anyone else, so it won't appear on your other devices. You can delete it with Start over, or from Settings.",
  },
  {
    q: "What if my budget can't cover all my goals?",
    a: "That's common, and it's what the tool is for. It shows which goals will be ready on time, how late the others would be, and what would fix it: how much more to save, a date that works, or a cost you can afford by the date you want.",
  },
];

// A round step for amounts in this currency: 500 rupees, 50 dollars.
const stepFor = (currency) => Math.max(1, exampleAmount(500, currency));

// Changes worth showing for this plan, each run through the full simulation.
function findLevers({ plan, goals, result, needed, fmt, change, step }) {
  const inputs = engineInputs(plan);
  if (result.allOnTime) {
    return needed > 0 && needed < plan.monthly
      ? [
          {
            label: `Save ${fmt(needed)} a month instead`,
            result: `Every date is still met, and ${fmt(plan.monthly - needed)} a month is free for something else`,
            apply: () => change({ monthly: needed }),
          },
        ]
      : [];
  }

  const count = (r) => (r.allOnTime ? "Every goal ready on time" : `${r.onTime.length} of ${goals.length} goals ready on time`);
  const levers = [];
  if (needed > 0) levers.push({ label: `Save ${fmt(needed)} a month`, result: "Every goal ready on time", apply: () => change({ monthly: needed }) });

  // The late goal that matters most.
  const late = goals.filter((g) => !result.onTime.includes(g.id)).sort((a, b) => b.importance - a.importance || a.due - b.due)[0];
  const edit = (patch) => ({ goals: plan.goals.map((g) => (g.id === late.id ? { ...g, ...patch } : g)) });
  if (result.reached[late.id]) {
    const due = addMonths(plan.month, result.reached[late.id] - 1);
    const moved = run(plan, edit({ due }));
    if (moved.onTime.length > result.onTime.length) {
      levers.push({ label: `Move ${goalName(late)} to ${monthName(due)}`, result: count(moved), apply: () => change(edit({ due })) });
    }
  }
  const target = affordableTarget({ ...inputs, id: late.id, step });
  // Worth suggesting only if it leaves most of the goal.
  if (target >= late.target / 2 && target > late.saved && target < late.target) {
    levers.push({
      label: `Spend ${fmt(target)} on ${goalName(late)}, not ${fmt(late.target)}`,
      result: "Every goal ready on time",
      apply: () => change(edit({ target, since: plan.month })),
    });
  }
  if (plan.stepUp < 10) {
    const raised = run(plan, { stepUp: 10 });
    const sooner = (result.months ?? 600) - (raised.months ?? 600);
    if (raised.onTime.length > result.onTime.length || sooner > 0) {
      levers.push({
        label: "Raise the amount 10% every year",
        result: raised.onTime.length > result.onTime.length ? count(raised) : `The last goal is ready ${inYears(sooner)} sooner`,
        note: "For example, whenever your pay goes up.",
        apply: () => change({ stepUp: 10 }),
      });
    }
  }
  return levers;
}

export default function FinancialGoalPlannerPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(v, currency, settings.compactNumbers);
  const symbol = (currencies.find((c) => c.code === currency) || currencies[0]).symbol;
  const inr = (rupees) => exampleAmount(rupees, currency);
  const step = stepFor(currency);

  // Goals sent over from /goals ("Plan the split").
  const location = useLocation();
  const navigate = useNavigate();
  const [sent] = useState(() => location.state?.importGoals ?? null);

  const [now] = useState(() => thisMonth());
  const [budget] = useState(myBudget);
  const [debts] = useState(() => (budget ? (myDebts(now)?.debts ?? []) : []));
  const free = budget ? Math.max(0, freeForGoals(budget)) : 0;
  // With a budget, a new plan starts from what it has free, not the example.
  const fresh = () => (budget ? { ...emptyPlan(now), monthly: free, follow: true } : null);
  const [saved, setSaved] = useState(() => {
    const loaded = loadPlan(now) ?? fresh();
    const plan = loaded?.follow && budget ? { ...loaded, monthly: free } : loaded;
    if (sent?.length) return importGoals(plan ?? emptyPlan(now), sent, nextColor);
    return plan && syncLinked(plan);
  });
  const [example, setExample] = useState(() => ({ currency, plan: examplePlan(currency, now) }));
  const [canSave, setCanSave] = useState(true);
  const [editing, setEditing] = useState(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    if (!sent) return;
    savePlan(saved);
    navigate(location.pathname, { replace: true, state: null });
    document.getElementById("planner-goals")?.scrollIntoView({ block: "start" });
    // Once, for the goals this visit arrived with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The example follows the visitor's currency; their own amounts never change.
  if (example.currency !== currency) setExample({ currency, plan: examplePlan(currency, now) });

  const isExample = !saved;
  const plan = saved ?? example.plan;

  const own = (next) => {
    if (!saved) trackEvent("goal_plan_started");
    setSaved(next);
    setCanSave(savePlan(next));
    setAt(0);
  };
  // Trying things on the example stays on the example. Entering or editing a
  // goal makes the plan theirs.
  const change = (changes) => {
    // An amount chosen here is theirs, and stops following the budget.
    const patch = "monthly" in changes ? { follow: false, ...changes } : changes;
    if (saved) own({ ...plan, ...patch });
    else {
      setExample({ currency, plan: { ...plan, ...patch } });
      setAt(0);
    }
  };

  const addGoal = (name) => {
    const id = `g_${Date.now()}`;
    own({ ...plan, goals: [...plan.goals, { ...newGoal(plan.month), id, name, color: nextColor(plan.goals) }] });
    setEditing(id);
  };
  const startOwn = () => {
    own(emptyPlan(now));
    setEditing(null);
    document.getElementById("planner-goals")?.scrollIntoView({ block: "start" });
  };
  const startOver = () => {
    deletePlan();
    setSaved(fresh());
    setExample({ currency, plan: examplePlan(currency, now) });
    setEditing(null);
    setAt(0);
  };

  const sums = useMemo(() => {
    const inputs = engineInputs(plan);
    const results = { ontime: planGoals({ ...inputs, order: "ontime" }), important: planGoals({ ...inputs, order: "important" }) };
    const result = results[plan.order];
    if (!result) return null;
    // Each goal as the engine sees it this month, with its name and colour.
    const goals = inputs.goals.filter((g) => g.target > 0).map((g) => ({ ...plan.goals.find((p) => p.id === g.id), ...g }));
    return { goals, results, result, needed: monthlyNeeded({ ...inputs, step }) };
  }, [plan, step]);

  const finished = sums?.result.months === 0;
  const working = sums && !finished;
  const levers = working && plan.monthly > 0 ? findLevers({ plan, ...sums, fmt, change, step }) : [];
  const waiting = isExample ? 0 : importable(plan).length;
  const shownAt = sums?.result.months ? Math.min(at, sums.result.months) : 0;

  return (
    <div className="relative overflow-x-clip bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="Financial Goal Planner: Split Your Monthly Budget"
        description="See how much of your income is really free for goals, then split it: what to save for each goal every month, and when each one will be ready. Free."
        path="/financial-goal-planner"
        keywords="financial goal planner, goal optimizer, budget allocation tool, multi-goal planning"
        jsonLd={[
          calculatorSchema({ name: "Financial Goal Planner", description: "Split one monthly amount across several goals and see the month each one is ready.", path: "/financial-goal-planner" }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Financial Goal Planner", path: "/financial-goal-planner" },
          ]),
          faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12">
        <Link
          to="/tools"
          className={`inline-flex rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}
        >
          Tools · goals
        </Link>
        <h1 className={`font-display mt-4 text-[38px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px] ${ink}`}>
          Financial goal planner: <span className={green}>one budget, every goal</span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
          Put in what you&apos;re saving for and what you can save each month. You get one plan: how much goes to each goal, and the month each
          one is ready.
        </p>

        <PlanBanner isExample={isExample} canSave={canSave} what="goals" onStart={() => startOwn()} onReset={startOver} />
        {budget && <FreeForGoals budget={budget} debts={debts} following={plan.follow === true} monthly={plan.monthly} onUse={() => change({ monthly: free, follow: true })} fmt={fmt} />}

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="lg:order-2 lg:sticky lg:top-[88px]">
            {working ? (
              <GoalStage
                plan={plan}
                goals={sums.goals}
                result={sums.result}
                needed={sums.needed}
                at={shownAt}
                setAt={setAt}
                fmt={fmt}
                onUseNeeded={() => change({ monthly: sums.needed })}
              />
            ) : (
              <section className="rounded-3xl bg-[radial-gradient(560px_320px_at_88%_6%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-7 sm:p-9">
                <p className="font-display text-[34px] font-extrabold leading-tight tracking-[-0.02em] text-[#34d399]">
                  {finished ? "Every goal is ready." : "Your plan starts with one goal"}
                </p>
                <p className="mt-3 max-w-[46ch] text-[15px] leading-7 text-[#eef1ec]/75">
                  {finished
                    ? "You've saved everything on this plan. Add your next goal when you're ready."
                    : "Add what you're saving for, what it costs and when you need it. Each goal appears here as a jar, and you'll see it fill."}
                </p>
                {finished && plan.log.length > 0 && (
                  <button type="button" onClick={() => own(undoSaved(plan))} className="mt-5 h-10 rounded-full border border-white/25 px-5 text-[13.5px] font-bold text-[#eef1ec]">
                    Undo the last month
                  </button>
                )}
              </section>
            )}
          </div>

          <div id="planner-goals" className="scroll-mt-24 space-y-6 lg:order-1">
            <div className={`space-y-6 p-5 sm:p-6 ${card}`}>
              <SliderField
                label="You can save a month"
                value={plan.monthly}
                onChange={(monthly) => change({ monthly })}
                min={0}
                max={inr(200000)}
                step={step}
                format={fmt}
                hint={
                  <>
                    An amount you can manage every month, not your best month.
                    {!budget && (
                      <>
                        {" "}
                        <Link to="/budget-planner" className="font-semibold underline underline-offset-2">Work it out with a budget</Link>
                      </>
                    )}
                  </>
                }
              />
            </div>

            <GoalList
              goals={plan.goals}
              month={plan.month}
              editing={editing}
              setEditing={setEditing}
              onAdd={addGoal}
              onChange={(id, patch) => own({ ...plan, goals: plan.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) })}
              onRemove={(id) => {
                own({ ...plan, goals: plan.goals.filter((g) => g.id !== id) });
                setEditing(null);
              }}
              waiting={waiting}
              onImport={() => own(importGoals(plan, importable(plan), nextColor))}
              fmt={fmt}
              symbol={symbol}
            />

            <div className={`space-y-6 p-5 sm:p-6 ${card}`}>
              <SliderField label="Raise it every year by" value={plan.stepUp} onChange={(stepUp) => change({ stepUp })} min={0} max={25} suffix="%" hint="If your pay usually goes up." />
              <LumpField
                lump={plan.lump}
                start={plan.month}
                onChange={(lump) => change({ lump })}
                max={inr(500000)}
                step={inr(5000)}
                fmt={fmt}
                hint="A bonus, tax refund or gift you'd put towards your goals."
              />
            </div>

            {working && sums.goals.length > 1 && <GoalOrder plan={plan} goals={sums.goals} results={sums.results} onChange={(order) => change({ order })} />}
          </div>
        </div>

        {working && plan.monthly > 0 && (
          <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            <GoalMonth
              plan={plan}
              goals={sums.goals}
              result={sums.result}
              isExample={isExample}
              now={now}
              fmt={fmt}
              onTick={() => {
                own(markSaved(plan));
                trackEvent("goal_plan_month_ticked");
              }}
              onUndo={() => own(undoSaved(plan))}
              onCatchUp={() => own({ ...plan, month: now })}
              onStart={startOwn}
            />
            <PlanLevers
              title={sums.result.allOnTime ? "You have room to spare" : "What would make it all fit"}
              intro="One change at a time, worked out on your plan."
              levers={levers}
            />
            {sums.result.months > 0 && (
              <>
                <div className="lg:col-span-2">
                  <GoalDates plan={plan} goals={sums.goals} result={sums.result} at={shownAt} setAt={setAt} />
                </div>
                <div className="min-w-0 lg:col-span-2">
                  <PlanTable
                    start={plan.month}
                    items={sums.goals.map((g) => ({ ...g, name: goalName(g) }))}
                    rows={sums.result.schedule}
                    amounts={(row) => row.deposits}
                    done={sums.result.reached}
                    doneText="ready"
                    extra={[
                      {
                        head: "Saved in total",
                        value: (row) => fmt(sums.goals.reduce((sum, g) => sum + row.balances[g.id], 0)),
                        strong: true,
                      },
                    ]}
                    fmt={fmt}
                    csv={() => planCsv(plan, sums.result)}
                    fileName="goal-plan.csv"
                  />
                </div>
              </>
            )}
          </div>
        )}

        <div className="mx-auto max-w-[860px]">
          <Methodology />
          <GoalPlannerGuide />
        </div>
      </div>
    </div>
  );
}

function Methodology() {
  return (
    <div className={`mt-14 p-6 ${card}`}>
      <h2 className={`font-display text-[17px] font-bold ${ink}`}>How this is worked out</h2>
      <p className={`mt-2 text-[13.5px] leading-6 ${muted}`}>
        Month by month. Each goal needs a level amount every month to be ready by its date, after the growth you entered. Goals are served
        soonest first, and money left over fills the next goal early. When a goal is reached, its share moves on. If the dates can&apos;t all
        be met, the planner looks for the set of goals it can meet, putting must-haves before wants and wants before nice-to-haves, and
        gives the rest the earliest dates that still work. Growth is assumed to be steady, which real investments aren&apos;t, and tax isn&apos;t included. This is a planning tool,
        not personal financial advice.
      </p>
    </div>
  );
}

// Worked example for the guide: the planner's own opening example, run
// through the real engine so the text always matches the tool.
const EXAMPLE_GOALS = GOALS.map((g) => ({ ...g, due: g.months, rate: 5 }));
const ON_TIME = planGoals({ goals: EXAMPLE_GOALS, monthly: GOAL_BUDGET });
const IMPORTANT = planGoals({ goals: EXAMPLE_GOALS, monthly: GOAL_BUDGET, order: "important" });
const TOGETHER = monthlyNeeded({ goals: EXAMPLE_GOALS, step: 500 });

function GoalPlannerGuide() {
  const { settings } = useSettings();
  const inr = (v) => formatCurrency(exampleAmount(v, settings.currency), settings.currency);
  const first = ON_TIME.schedule[0].deposits;
  const [wedding, emergency, laptop] = GOALS;

  return (
    <div className="mt-14 space-y-10">
      <CalcSection title="A worked example">
        <p>
          Say you can save {inr(GOAL_BUDGET)} a month and want three things in 12 months: a {inr(wedding.target)} wedding, a{" "}
          {inr(emergency.target)} emergency fund and a {inr(laptop.target)} laptop. You&apos;ve already saved {inr(wedding.saved)},{" "}
          {inr(emergency.saved)} and {inr(laptop.saved)} towards them. Having all three on time would take about {inr(TOGETHER)} a
          month, far more than you have.
        </p>
        <p>
          <strong>Most goals on time</strong> puts {inr(first.emergency)} a month into the emergency fund and {inr(first.laptop)} into the
          laptop, so both are ready in month {ON_TIME.reached.laptop}. The other {inr(GOAL_BUDGET - first.emergency - first.laptop)} goes to the wedding. Once the first two are
          done, all the money moves there, and it&apos;s ready in month {ON_TIME.reached.wedding}.
        </p>
        <p>
          <strong>Most important first</strong> puts everything into the wedding. It&apos;s ready in month {IMPORTANT.reached.wedding}, still
          late, and now the emergency fund waits until month {IMPORTANT.reached.emergency} and the laptop until month {IMPORTANT.reached.laptop}.
          Neither is wrong. Seeing the trade-off helps you choose, or move the wedding to a date that works.
        </p>
      </CalcSection>

      <CalcSection title="How to use the planner">
        <p>
          Start with an amount you can save every month, not your best month. Add each goal with its cost, what you&apos;ve saved so far and when
          you need it, and say whether it&apos;s a must-have, a want or nice to have. Each month, save what the plan says and tick it off. If your
          pay, prices or plans change, edit the numbers and the plan adjusts.
        </p>
        <p>
          For a single goal you can also use the{" "}
          <Link to="/goal-sip" className="font-semibold underline decoration-current/30 underline-offset-2">
            goal SIP calculator
          </Link>
          . If one of your goals is buying a home, the{" "}
          <Link to="/verdict/rent-vs-buy" className="font-semibold underline decoration-current/30 underline-offset-2">
            rent vs buy verdict
          </Link>{" "}
          checks whether buying makes sense for you first, and for retirement,{" "}
          <Link to="/blog/how-much-to-save-for-retirement-by-age" className="font-semibold underline decoration-current/30 underline-offset-2">
            how much to save for retirement by age
          </Link>{" "}
          gives realistic targets. Before committing a budget, the{" "}
          <Link to="/financial-health-checkup" className="font-semibold underline decoration-current/30 underline-offset-2">
            financial health checkup
          </Link>{" "}
          shows whether your emergency fund and debts leave room for it. If you owe money on cards, the{" "}
          <Link to="/debt-payoff-planner" className="font-semibold underline decoration-current/30 underline-offset-2">
            debt payoff planner
          </Link>{" "}
          comes first.
        </p>
      </CalcSection>

      <VerdictFAQ items={FAQ_ITEMS} />
    </div>
  );
}
