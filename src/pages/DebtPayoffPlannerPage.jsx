import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, calculatorSchema, faqSchema } from "@/components/seo/schema";
import CalcSection from "@/components/calculators/CalcSection";
import SliderField from "@/components/calculators/SliderField";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";
import DebtCurve from "@/components/debt/DebtCurve";
import DebtList from "@/components/debt/DebtList";
import DebtMonth from "@/components/debt/DebtMonth";
import DebtOrder from "@/components/debt/DebtOrder";
import DebtStage from "@/components/debt/DebtStage";
import BudgetStrip from "@/components/plan/BudgetStrip";
import LumpField from "@/components/plan/LumpField";
import PlanBanner from "@/components/plan/PlanBanner";
import PlanLevers from "@/components/plan/PlanLevers";
import PlanTable from "@/components/plan/PlanTable";
import { nextColor } from "@/components/plan/colors";
import { card, green, ink, muted } from "@/components/plan/styles";
import { inYears } from "@/components/plan/time";
import { DEBT_EXTRA } from "@/data/toolExamples";
import { currencies } from "@/data/currencies";
import { useSettings } from "@/context/SettingsContext";
import { addLoans, loansToAdd, myDebts, planFromBudget, saveDebts } from "@/services/tools/budgetDebts";
import { loadPlan as loadBudget } from "@/services/tools/budgetPlan";
import { compareDebtStrategies, extraNeeded } from "@/services/tools/debtPayoffStrategy";
import {
  clearedDebts,
  compare,
  deletePlan,
  emptyPlan,
  examplePlan,
  freedUp,
  markPaid,
  planCsv,
  run,
  undoPaid,
} from "@/services/tools/debtPlan";
import { monthName, thisMonth } from "@/services/tools/months";
import { trackEvent } from "@/lib/analytics";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";

const FAQ_ITEMS = [
  { q: "Why do snowball and avalanche sometimes take the same number of months?", a: "When your extra payment is large relative to your balances, both strategies clear everything at close to the same pace — the difference is mainly in total interest paid, and in which debt disappears first (a real psychological factor snowball is built around)." },
  { q: "Which is better, snowball or avalanche?", a: "Avalanche always pays the same or less total interest, because the most expensive debt shrinks first. Snowball can pay a little more interest but clears small debts sooner, and those early wins help many people keep going. If the interest difference is small, pick the one you'll actually stick to." },
  { q: "Should I invest or pay off debt first?", a: "Compare the loan's interest rate with what you can realistically earn after tax. Credit card debt at 36% a year beats almost any investment return, so clear it first. A home loan at 8 to 9% is a closer call. The debt vs invest verdict on FINAIW works through that decision with your own numbers." },
  { q: "Do I have to type in loans that are already in my budget?", a: "No. Loans in your saved Budget Planner show up here by themselves. If you add what you owe or the interest rate in one place, it appears in the other too." },
  { q: "Does the order I enter debts in matter?", a: "No. The plan sorts them itself: smallest balance first for snowball, highest interest rate first for avalanche." },
  { q: "What if my payments don't even cover the interest?", a: "Then the balance grows however long you pay. The planner tells you when that happens and works out the extra amount a month that would clear everything within 10 years." },
  { q: "Is my debt information stored or shared?", a: "Your plan is saved only in this browser, on this device. It isn't sent to FINAIW or anyone else, so it won't appear on your other devices. You can delete it with Start over, or from Settings." },
];

// 1, 2 or 5 followed by zeros: the nearest easy amount at or above `n`.
function roundUp(n) {
  const power = 10 ** Math.floor(Math.log10(Math.max(1, n)));
  return [1, 2, 5, 10].find((m) => m * power >= n) * power;
}

// Changes worth showing for this plan, each run through the full simulation.
// `apply` is left out where the change isn't the visitor's to make here.
function findLevers({ plan, debts, result, fmt, change }) {
  if (!result.months) return [];
  const more = roundUp(result.budget * 0.1);
  const once = roundUp(result.budget * 2);
  const lump = { amount: plan.lump.amount + once, month: plan.month };
  const dearest = [...debts].sort((a, b) => b.rate - a.rate)[0];
  const halfRate = Math.round(dearest.rate) / 2;

  const options = [
    { label: `${fmt(more)} more every month`, change: { extra: plan.extra + more }, apply: true },
    // Only when no one-off is planned already, or this would move it.
    plan.lump.amount === 0 && { label: `A one-off ${fmt(once)} in ${monthName(plan.month)}`, change: { lump }, apply: true, note: "A bonus, a tax refund or something you sell." },
    dearest.rate >= 15 && {
      label: `${dearest.name || "Your dearest debt"} at ${halfRate}%, not ${dearest.rate}%`,
      change: { debts: plan.debts.map((d) => (d.id === dearest.id ? { ...d, rate: halfRate } : d)) },
      note: "By moving it to a cheaper loan, or asking the lender. Count any transfer fee against this.",
    },
  ].filter(Boolean);

  return options
    .map((o) => {
      const r = run(plan, o.change);
      return {
        label: o.label,
        note: o.note,
        interest: result.totalInterest - r.totalInterest,
        result: `Saves ${fmt(result.totalInterest - r.totalInterest)}${r.months < result.months ? `, ${inYears(result.months - r.months)} sooner` : ""}`,
        apply: o.apply ? () => change(o.change) : null,
      };
    })
    .filter((o) => o.interest >= 1);
}

export default function DebtPayoffPlannerPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(v, currency, settings.compactNumbers);
  const symbol = (currencies.find((c) => c.code === currency) || currencies[0]).symbol;
  const inr = (rupees) => exampleAmount(rupees, currency);

  const [now] = useState(() => thisMonth());
  const [saved, setSaved] = useState(() => myDebts(now));
  const [budget, setBudget] = useState(() => loadBudget(now));
  const [hidden, setHidden] = useState(false);
  const [example, setExample] = useState(() => ({ currency, plan: examplePlan(currency, now) }));
  const [canSave, setCanSave] = useState(true);
  const [editing, setEditing] = useState(null);
  const [at, setAt] = useState(0);

  // The example follows the visitor's currency; their own amounts never change.
  if (example.currency !== currency) setExample({ currency, plan: examplePlan(currency, now) });

  const isExample = !saved;
  const plan = saved ?? example.plan;

  const own = (next) => {
    if (!saved) trackEvent("debt_plan_started");
    setSaved(next);
    setCanSave(saveDebts(next));
    setBudget(loadBudget(now));
    setAt(0);
  };
  // Trying things on the example stays on the example. Entering a debt makes
  // the plan theirs.
  const change = (patch) => {
    if (saved) own({ ...plan, ...patch });
    else {
      setExample({ currency, plan: { ...plan, ...patch } });
      setAt(0);
    }
  };

  const addDebt = (name) => {
    const id = `d_${Date.now()}`;
    own({ ...plan, debts: [...plan.debts, { id, name, balance: 0, rate: 0, minPayment: 0, color: nextColor(plan.debts) }] });
    setEditing(id);
  };
  const startOwn = () => {
    own(emptyPlan(now));
    setEditing(null);
    document.getElementById("your-debts")?.scrollIntoView({ block: "start" });
  };
  const startOver = () => {
    deletePlan();
    setSaved(planFromBudget(budget, now));
    setExample({ currency, plan: examplePlan(currency, now) });
    setEditing(null);
    setAt(0);
  };

  const debts = useMemo(() => plan.debts.filter((d) => d.balance > 0), [plan.debts]);
  const clearedIds = useMemo(() => new Set(clearedDebts(plan).map((d) => d.id)), [plan]);
  const sums = useMemo(() => {
    const result = run(plan);
    if (!result) return null;
    return {
      result,
      baseline: run(plan, { extra: 0, lump: { ...plan.lump, amount: 0 } }),
      compare: compare(plan),
      needed: result.neverPaidOff ? extraNeeded({ debts: plan.debts, strategy: plan.strategy, freed: freedUp(plan), step: Math.max(1, exampleAmount(100, currency)) }) : 0,
    };
  }, [plan, currency]);

  const linked = isExample ? [] : plan.debts.filter((d) => d.budgetId);
  const toAdd = isExample ? [] : loansToAdd(plan, budget);
  const finished = !sums && plan.log.length > 0;
  const levers = sums ? findLevers({ plan, debts, result: sums.result, fmt, change }) : [];

  return (
    <div className="relative overflow-x-clip bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="Debt Payoff Planner: Snowball vs Avalanche"
        description="List your loans and cards and compare snowball vs avalanche month by month: total interest, your debt-free date and which one wins. Free, no signup."
        path="/debt-payoff-planner"
        keywords="debt payoff calculator, debt snowball calculator, debt avalanche calculator, debt payoff strategy, pay off multiple debts"
        jsonLd={[
          calculatorSchema({ name: "Debt Payoff Planner", description: "Compare the snowball and avalanche methods month by month and see your debt-free date.", path: "/debt-payoff-planner" }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Debt Payoff Strategy Planner", path: "/debt-payoff-planner" },
          ]),
          faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12">
        <Link
          to="/tools"
          className={`inline-flex rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}
        >
          Tools · debt
        </Link>
        <h1 className={`font-display mt-4 text-[38px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px] ${ink}`}>
          Debt payoff planner: <span className={green}>see the month you&apos;re free</span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
          Put in every debt you carry. You get one plan: what to pay each month, which debt to hit first, and the month the last one is
          gone.
        </p>

        <PlanBanner isExample={isExample} canSave={canSave} what="debts" onStart={startOwn} onReset={startOver} />
        {!hidden && toAdd.length > 0 && (
          <BudgetStrip
            title={`Your budget has ${toAdd.length === 1 ? "a loan that isn't" : `${toAdd.length} loans that aren't`} here: ${toAdd.map((i) => i.name).join(", ")}.`}
            note="One with the same name as a debt below is matched to it, not added twice."
            actions={[{ label: "Add from my budget", onClick: () => own(addLoans(plan, budget)) }, { label: "Not now", onClick: () => setHidden(true) }]}
          />
        )}
        {linked.length > 0 && (
          <BudgetStrip
            matched
            title={linked.length === 1 ? `${linked[0].name || "This loan"} comes from your budget.` : `${linked.length} loans come from your budget.`}
            note={linked.some((d) => !(d.balance > 0) && !clearedIds.has(d.id)) ? "Add what you still owe and the interest rate below. They're saved in your budget too." : "A change here or there shows in both."}
            actions={[{ label: "Open my budget", to: "/budget-planner" }]}
          />
        )}

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="lg:order-2 lg:sticky lg:top-[88px]">
            {sums ? (
              <DebtStage
                plan={plan}
                debts={debts}
                result={sums.result}
                baseline={sums.baseline}
                at={sums.result.months ? Math.min(at, sums.result.months) : 0}
                setAt={setAt}
                fmt={fmt}
                needed={sums.needed}
                onUseNeeded={() => change({ extra: sums.needed })}
              />
            ) : (
              <section className="rounded-3xl bg-[radial-gradient(560px_320px_at_88%_6%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-7 sm:p-9">
                <p className="font-display text-[34px] font-extrabold leading-tight tracking-[-0.02em] text-[#34d399]">
                  {finished ? "You're debt-free." : "Your plan starts with one debt"}
                </p>
                <p className="mt-3 max-w-[46ch] text-[15px] leading-7 text-[#eef1ec]/75">
                  {finished
                    ? `You made ${plan.log.length} payment${plan.log.length === 1 ? "" : "s"} and cleared everything on this plan. The money you were paying each month is yours again.`
                    : "Add what you owe, its interest rate and what you pay each month. Your debts appear here as towers, and you'll see them come down."}
                </p>
                {finished && (
                  <button type="button" onClick={() => own(undoPaid(plan))} className="mt-5 h-10 rounded-full border border-white/25 px-5 text-[13.5px] font-bold text-[#eef1ec]">
                    Undo the last payment
                  </button>
                )}
              </section>
            )}
          </div>

          <div id="your-debts" className="scroll-mt-24 space-y-6 lg:order-1">
            <DebtList
              debts={plan.debts}
              editing={editing}
              setEditing={setEditing}
              onAdd={addDebt}
              onChange={(id, patch) => own({ ...plan, debts: plan.debts.map((d) => (d.id === id ? { ...d, ...patch } : d)) })}
              onRemove={(id) => {
                own({ ...plan, debts: plan.debts.filter((d) => d.id !== id) });
                setEditing(null);
              }}
              clearedIds={clearedIds}
              fmt={fmt}
              symbol={symbol}
            />

            <div className={`space-y-6 p-5 sm:p-6 ${card}`}>
              <SliderField
                label="Extra you can pay a month"
                value={plan.extra}
                onChange={(extra) => change({ extra })}
                min={0}
                max={inr(50000)}
                step={inr(500)}
                format={fmt}
                hint="On top of every debt's own payment."
              />
              <LumpField
                lump={plan.lump}
                start={plan.month}
                onChange={(lump) => change({ lump })}
                max={inr(500000)}
                step={inr(5000)}
                fmt={fmt}
                hint="A bonus, tax refund or gift you'd put towards debt."
              />
            </div>

            {sums && <DebtOrder plan={plan} debts={debts} compare={sums.compare} onChange={(strategy) => change({ strategy })} fmt={fmt} />}
          </div>
        </div>

        {sums && (
          <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            <DebtMonth
              plan={plan}
              result={sums.result}
              debts={debts}
              isExample={isExample}
              now={now}
              fmt={fmt}
              onTick={() => {
                own(markPaid(plan));
                trackEvent("debt_plan_payment_ticked");
              }}
              onUndo={() => own(undoPaid(plan))}
              onCatchUp={() => own({ ...plan, month: now })}
              onStart={startOwn}
            />
            <PlanLevers title="What would get you out sooner" intro="One change at a time, worked out on your plan." levers={levers} />
            {sums.result.months && (
              <>
                <div className="lg:col-span-2">
                  <DebtCurve plan={plan} result={sums.result} baseline={sums.baseline} at={Math.min(at, sums.result.months)} setAt={setAt} fmt={fmt} />
                </div>
                <div className="min-w-0 lg:col-span-2">
                  <PlanTable
                    start={plan.month}
                    items={debts.map((d) => ({ ...d, name: d.name || "Unnamed debt" }))}
                    rows={sums.result.schedule}
                    amounts={(row) => row.payments}
                    done={sums.result.payoffMonth}
                    doneText="cleared"
                    extra={[
                      { head: "Interest added", value: (row) => fmt(row.interest) },
                      { head: "Still owed", value: (row) => fmt(row.owed), strong: true },
                    ]}
                    fmt={fmt}
                    csv={() => planCsv(plan, sums.result)}
                    fileName="debt-payoff-plan.csv"
                  />
                </div>
              </>
            )}
          </div>
        )}

        <div className="mx-auto max-w-[860px]">
          <Methodology />
          <DebtGuide />
          <VerdictFAQ items={FAQ_ITEMS} className="mt-14" />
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
        Month by month: interest is added to every balance, each debt gets its own payment, and your extra money goes to one debt until
        it&apos;s gone. The total you pay stays the same until the end, so whatever a cleared debt no longer needs moves to the next one.
        &quot;Only the minimums&quot; works the same way without your extra money. It assumes your rates and payments don&apos;t change. In
        real life a card&apos;s minimum falls as the balance does, and lenders may charge fees for paying early. This is a planning tool, not
        personal financial advice.
      </p>
    </div>
  );
}

// Worked example for the guide, run through the real simulation so the
// numbers always match the tool. The page's own default debts are a case
// where both strategies agree, so this uses one where they differ.
const EXAMPLE_DEBTS = [
  { id: "consumer", name: "Consumer loan", balance: 40000, rate: 16, minPayment: 3000 },
  { id: "card", name: "Credit card", balance: 150000, rate: 36, minPayment: 6000 },
  { id: "personal", name: "Personal loan", balance: 300000, rate: 14, minPayment: 8000 },
];
const EXAMPLE = compareDebtStrategies({ debts: EXAMPLE_DEBTS, extraMonthly: DEBT_EXTRA });

function DebtGuide() {
  const { settings } = useSettings();
  const inr = (v) => formatCurrency(exampleAmount(v, settings.currency), settings.currency);
  const { snowball, avalanche } = EXAMPLE;

  return (
    <div className="mt-14 space-y-10">
      <CalcSection title="Snowball vs avalanche, in plain words">
        <p>
          Both strategies pay the minimum on every debt and put all the extra money on one target
          debt. When that debt is gone, its minimum payment joins the extra amount and rolls onto
          the next target, so the payment you throw at debt keeps growing. The only difference is
          the order.
        </p>
        <p>
          <strong>Snowball</strong> targets the smallest balance first. You clear a whole debt
          sooner, which feels good and keeps many people motivated. <strong>Avalanche</strong>{" "}
          targets the highest interest rate first. It's the cheapest order mathematically, because
          the most expensive money is paid off first.
        </p>
      </CalcSection>

      <CalcSection title="A worked example">
        <p>
          Say you owe {inr(EXAMPLE_DEBTS[0].balance)} on a consumer loan at{" "}
          {EXAMPLE_DEBTS[0].rate}%, {inr(EXAMPLE_DEBTS[1].balance)} on a credit card at{" "}
          {EXAMPLE_DEBTS[1].rate}% and {inr(EXAMPLE_DEBTS[2].balance)} on a personal loan at{" "}
          {EXAMPLE_DEBTS[2].rate}%, with {inr(EXAMPLE.totalMinPayments)} of minimum payments and{" "}
          {inr(DEBT_EXTRA)} extra each month.
        </p>
        <p>
          Snowball clears the consumer loan in month {snowball.payoffMonth.consumer}, an early win,
          and pays {inr(snowball.totalInterest)} in total interest. Avalanche goes after the credit
          card first and pays {inr(avalanche.totalInterest)}, saving {inr(EXAMPLE.interestSaved)}.
          Both are debt-free in {avalanche.months} months. Here the choice comes down to whether
          that early win is worth {inr(EXAMPLE.interestSaved)} to you.
        </p>
      </CalcSection>

      <CalcSection title="Getting out of debt faster">
        <p>
          The extra monthly amount matters far more than the strategy. Even a small amount
          more each month can cut months off the plan, so try changing it above and watch the
          payoff date move. Stop adding new debt while you pay down the old, especially on credit
          cards, and never pay only the card's minimum due: at 36% or more a year, the balance
          barely moves.
        </p>
        <p>
          Before prepaying a loan, check whether your lender charges a prepayment or foreclosure
          fee. If you're unsure whether to prepay or invest, the{" "}
          <Link to="/verdict/debt-vs-invest" className="font-semibold underline decoration-current/30 underline-offset-2">
            debt vs invest verdict
          </Link>{" "}
          compares both with your own numbers, and the{" "}
          <Link to="/emi-calculator" className="font-semibold underline decoration-current/30 underline-offset-2">
            EMI calculator
          </Link>{" "}
          shows what any loan really costs.
        </p>
        <p>
          To see what different loan sizes cost each month before you borrow again, read{" "}
          <Link to="/blog/emi-for-every-loan-amount" className="font-semibold underline decoration-current/30 underline-offset-2">
            EMI for every loan amount
          </Link>
          . If you're weighing a car loan, the{" "}
          <Link to="/verdict/lease-vs-buy-car" className="font-semibold underline decoration-current/30 underline-offset-2">
            lease vs buy verdict
          </Link>{" "}
          compares the real cost of each. And the{" "}
          <Link to="/financial-health-checkup" className="font-semibold underline decoration-current/30 underline-offset-2">
            financial health checkup
          </Link>{" "}
          shows how your debt load affects your overall financial health score.
        </p>
      </CalcSection>
    </div>
  );
}
