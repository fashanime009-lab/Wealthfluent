import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, calculatorSchema, faqSchema } from "@/components/seo/schema";
import CalcSection from "@/components/calculators/CalcSection";
import CalcTable from "@/components/calculators/CalcTable";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";
import BudgetNext from "@/components/budget/BudgetNext";
import BudgetItems from "@/components/budget/BudgetItems";
import Backup from "@/components/budget/Backup";
import BudgetStage from "@/components/budget/BudgetStage";
import Income from "@/components/budget/Income";
import MonthCheck from "@/components/budget/MonthCheck";
import Payday from "@/components/budget/Payday";
import PlanBanner from "@/components/plan/PlanBanner";
import PlanLevers from "@/components/plan/PlanLevers";
import { green, ink, muted } from "@/components/plan/styles";
import { currencies } from "@/data/currencies";
import { useSettings } from "@/context/SettingsContext";
import {
  addToSavings,
  cutItem,
  deletePlan,
  examplePlan,
  loadPlan,
  monthly,
  newItem,
  percent,
  ruleOf,
  savedAfterRise,
  savePlan,
  settle,
  starterPlan,
  sumUp,
} from "@/services/tools/budgetPlan";
import { yearStart } from "@/services/tools/financialYear";
import { thisMonth } from "@/services/tools/months";
import { trackEvent } from "@/lib/analytics";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";

const PATH = "/budget-planner";
const link = "font-semibold underline decoration-current/30 underline-offset-4";

const FAQ_ITEMS = [
  { q: "What is the 50/30/20 rule?", a: "It splits your take-home pay three ways: 50% for needs, 30% for wants, and 20% for savings, investments and extra debt payments. It's a starting point, not a law. If your needs take more than half, use 60/20/20 or 70/20/10 and work back towards it." },
  { q: "Do I use my salary before or after tax?", a: "After tax. Use the amount that reaches your bank account, once tax, provident fund or pension contributions and other deductions are taken out." },
  { q: "Is a loan payment a need or savings?", a: "The payment you must make is a need, because missing it has consequences. Anything you choose to pay on top counts as savings, since it reduces what you owe faster." },
  { q: "Where do yearly bills go?", a: "Choose \"a year\" or \"every 3 months\" next to the amount. The planner turns it into a monthly figure and adds up how much to set aside, so an insurance premium or a holiday doesn't wreck one month." },
  { q: "What if my income changes every month?", a: "Record each month's income, with its month and year, and the planner can build your budget on your lowest or your average month from the last year. Lowest is safer. In a better month, send the extra to your emergency fund first, then to your goals, and only then to wants." },
  { q: "How do I work out my average monthly income?", a: "Add up what came in over the months you're counting, then divide by the number of months, including any month when nothing came in. Leaving out empty months makes the average too high. Keep bonuses separate, because you can't count on them every month." },
  { q: "Can I see my income and spending by financial year?", a: "Yes. Record your months and the planner adds up income, needs, wants, savings and what's left for each year. In Indian rupees and British pounds the year starts in April, in Australian dollars in July, and in US dollars in January." },
  { q: "Where do I put a yearly bonus?", a: "Add it as a \"Bonus or one-off\" in the month it arrives. It counts in that month's balance and in the year's total, but not in your monthly budget, because a bonus isn't certain. Send it to savings or an expensive debt before anything else." },
  { q: "Does my budget work with the other tools?", a: "Yes. The Money Calendar shows your pay, needs, wants and savings. The Goal Planner uses what's really free each month. The Debt Payoff Planner lists your loans, with the interest and balance you enter here. The Risk Analyzer puts your investments through a crash. The Health Checkup takes your totals and shows each month you've recorded. The SIP, Retirement, FIRE and Lumpsum calculators offer your numbers at the press of a button. It all stays in your browser." },
  { q: "Is my budget stored or shared?", a: "Your budget is saved only in this browser, on this device. It isn't sent to FINAIW or anyone else, so it won't appear on your other devices unless you download a backup and restore it there. Clearing your browser deletes it. You can also delete it with Start over, or from Settings." },
];

const NEED_OR_WANT = [
  ["Groceries", "Need", "Eating out and delivery are wants"],
  ["Phone and internet", "Need", "The newest phone is a want"],
  ["Getting to work", "Need", "Weekend cab rides are wants"],
  ["Card minimum, loan EMI", "Need", "Paying extra counts as savings"],
  ["Gym, streaming, hobbies", "Want", "Worth keeping if you use them"],
  ["Gifts and festivals", "Want", "Plan them as a yearly amount"],
];

// Changes that would help this budget, each worked out on it.
function findLevers({ plan, sums, fmt, change }) {
  const levers = [];
  const over = sums.left <= -1;
  const wants = plan.items.filter((i) => i.kind === "want" && i.amount > 0).sort((a, b) => monthly(b) - monthly(a));
  const saves = (next) => `Saving goes from ${percent(sums.shares.save)} to ${percent(sumUp(next).shares.save)} of pay`;
  for (const item of wants.slice(0, 2)) {
    const cut = cutItem(plan, item.id, 25);
    if (cut.freed < 1) continue;
    const left = -sumUp(cut.plan).left;
    levers.push({
      label: `Spend a quarter less on ${item.name || "your biggest want"}`,
      result: over ? (left >= 1 ? `Overspend drops to ${fmt(left)} a month` : "That closes the gap") : `${fmt(cut.freed * 12)} more saved in a year`,
      note: over ? `Frees ${fmt(cut.freed)} a month.` : `${saves(cut.plan)}.`,
      apply: () => change(cut.plan),
    });
  }
  if (!over && sums.left >= 1) {
    const next = addToSavings(plan, sums.left);
    levers.push({ label: `Give the last ${fmt(sums.left)} a job`, result: `${fmt(sums.left * 12)} more saved in a year`, note: `${saves(next)}.`, apply: () => change(next) });
  }
  if (!over) {
    levers.push({
      label: "Save half of your next pay rise",
      result: `With a 10% rise, saving reaches ${percent(savedAfterRise(plan, 10, 50))} of pay`,
      note: "The other half is still yours to spend, so nothing feels cut.",
    });
  }
  const biggest = plan.items.filter((i) => i.kind === "need").sort((a, b) => monthly(b) - monthly(a))[0];
  if (biggest && sums.shares.need > ruleOf(plan).need + 0.5) {
    levers.push({
      label: `Your biggest need is ${biggest.name || "not named yet"}`,
      result: `It takes ${percent((monthly(biggest) / plan.pay) * 100)} of your pay`,
      note: `Your needs are ${fmt(sums.totals.need - sums.targets.need)} a month above the ${ruleOf(plan).need}% target, so this is the first place to look for a better deal.`,
    });
  }
  return levers;
}

export default function BudgetPlannerPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(Math.round(v), currency, settings.compactNumbers);
  const symbol = (currencies.find((c) => c.code === currency) || currencies[0]).symbol;

  const start = yearStart(currency);
  const [now] = useState(() => thisMonth());
  const [saved, setSaved] = useState(() => loadPlan(now));
  const [example, setExample] = useState(() => ({ currency, plan: examplePlan(currency, now) }));
  const [canSave, setCanSave] = useState(true);

  // The example follows the visitor's currency; their own amounts never change.
  if (example.currency !== currency) setExample({ currency, plan: examplePlan(currency, now) });

  const isExample = !saved;
  const plan = saved ?? example.plan;
  const sums = useMemo(() => sumUp(plan), [plan]);

  const own = (changed) => {
    const next = settle(changed, now);
    if (!saved) trackEvent("budget_started");
    setSaved(next);
    setCanSave(savePlan(next));
  };
  // Trying ideas on the example stays on the example. Typing an amount makes
  // the budget theirs.
  const change = (next) => (saved ? own(next) : setExample({ currency, plan: next }));

  // The first real edit keeps the example's items to type over, but not the
  // example's month: that never happened to this visitor.
  const mine = saved ?? { ...plan, log: [] };

  const startOwn = () => {
    own(starterPlan());
    document.getElementById("your-month")?.scrollIntoView({ block: "start" });
  };
  const startOver = () => {
    deletePlan();
    setSaved(null);
    setExample({ currency, plan: examplePlan(currency, now) });
  };

  const levers = plan.pay > 0 && sums.used > 0 ? findLevers({ plan, sums, fmt, change }) : [];
  const tablePay = [30000, 60000, 100000, 200000].map((v) => exampleAmount(v, currency));

  return (
    <div className="relative overflow-x-clip bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="50/30/20 Budget Planner: Free Monthly Calculator"
        description="Free budget planner: split your pay by the 50/30/20 rule, record income and spending by month, and see totals for each financial year. No signup."
        path={PATH}
        keywords="budget planner, 50/30/20 rule calculator, 50 30 20 budget, monthly budget planner, budget calculator, salary budget planner"
        jsonLd={[
          calculatorSchema({ name: "50/30/20 Budget Planner", description: "Plan a month's take-home pay across needs, wants and savings, and compare it with the 50/30/20 rule.", path: PATH }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Budget Planner", path: PATH },
          ]),
          faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12">
        <Link to="/tools" className={`inline-flex rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}>
          Tools · budget
        </Link>
        <h1 className={`font-display mt-4 text-[38px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px] ${ink}`}>
          Budget planner: <span className={green}>give your pay a job</span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
          Enter what comes in and what goes out. See how your month compares with the 50/30/20 rule, and what to do with your money on
          payday.
        </p>

        <PlanBanner isExample={isExample} canSave={canSave} what="pay and bills" noun="budget" onStart={startOwn} onReset={startOver} />

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="lg:sticky lg:top-[88px] lg:order-2">
            <BudgetStage plan={plan} sums={sums} onRule={(rule) => change({ ...plan, rule })} onSaveLeft={(left) => change(addToSavings(plan, left))} fmt={fmt} />
          </div>
          <div id="your-month" className="scroll-mt-24 space-y-5 lg:order-1">
            <Income
              plan={plan}
              now={now}
              symbol={symbol}
              fmt={fmt}
              onPay={(pay) => own({ ...mine, pay, payFrom: "typed" })}
              onPayFrom={(payFrom) => own({ ...mine, payFrom })}
              onAdd={(list) => own({ ...mine, incomes: [...mine.incomes, ...list.map((income, n) => ({ id: `p_${Date.now()}_${n}`, ...income }))] })}
              onRemove={(id) => own({ ...mine, incomes: mine.incomes.filter((i) => i.id !== id) })}
            />
            <BudgetItems
              plan={plan}
              sums={sums}
              symbol={symbol}
              fmt={fmt}
              onItem={(id, patch) => own({ ...mine, items: mine.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })}
              onRemove={(id) => own({ ...mine, items: mine.items.filter((i) => i.id !== id) })}
              onAdd={(kind, name) => own({ ...mine, items: [...mine.items, newItem({ id: `i_${Date.now()}`, kind, name })] })}
            />
          </div>
        </div>

        {plan.pay > 0 && sums.used > 0 && (
          <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            {sums.left > -1 && <Payday plan={plan} sums={sums} now={now} fmt={fmt} />}
            <PlanLevers title="What would help most" intro="One change at a time, worked out on your budget." levers={levers} />
          </div>
        )}
        <div className="mt-6 space-y-6">
          {(sums.used > 0 || plan.log.length > 0 || plan.incomes.length > 0) && (
            <MonthCheck key={isExample ? "example" : "own"} plan={plan} now={now} isExample={isExample} start={start} symbol={symbol} fmt={fmt} onSave={own} onStart={startOwn} />
          )}
          <BudgetNext plan={plan} now={now} isExample={isExample} currency={currency} fmt={fmt} />
          <Backup plan={plan} start={start} now={now} isExample={isExample} onRestore={own} />
        </div>

        <div className="mx-auto mt-14 max-w-[860px]">
          <CalcSection title="How much is 50/30/20 of my pay?">
            <CalcTable
              caption="Monthly take-home pay, split by the 50/30/20 rule"
              columns={["Take-home pay", "Needs (50%)", "Wants (30%)", "Savings (20%)"]}
              rows={tablePay.map((pay) => [fmt(pay), fmt(pay * 0.5), fmt(pay * 0.3), fmt(pay * 0.2)])}
            />
            <p>
              The rule works on take-home pay, not the salary in your offer letter. It gives you three totals to stay inside, so you
              don&apos;t have to track every coffee.
            </p>
          </CalcSection>
          <CalcSection title="Is it a need or a want?">
            <CalcTable caption="Ask: would I still pay for this if I lost my job tomorrow?" columns={["Spending", "Usually a", "But"]} rows={NEED_OR_WANT} />
            <p>Unsure about one? Put it in wants. Those are the ones you can change this month.</p>
          </CalcSection>
          <CalcSection title="What if 50/30/20 doesn't fit?">
            <p>
              In an expensive city, rent alone can push needs past half of your pay. Take the difference from wants before you take it
              from savings: that&apos;s 60/20/20. If needs reach 70%, save 10% for now and raise it with every pay rise. The planner tells
              you when a different split suits your numbers.
            </p>
            <p>
              Paying off a credit card? Count the extra payments as savings until it&apos;s gone, and use the{" "}
              <Link to="/debt-payoff-planner" className={link}>Debt Payoff Planner</Link> to pick the order. For the habits behind a budget
              that lasts, read{" "}
              <Link to="/learn/budgeting-basics" className={link}>Budgeting Basics</Link>. Once you know what you can save, the{" "}
              <Link to="/financial-goal-planner" className={link}>Goal Planner</Link> gives it dates.
            </p>
          </CalcSection>
          <p className={`mt-8 text-[12.5px] leading-5 ${muted}`}>For education only. The rules are common guidelines, not advice for your situation.</p>
          <VerdictFAQ items={FAQ_ITEMS} className="mt-14" />
        </div>
      </div>
    </div>
  );
}
