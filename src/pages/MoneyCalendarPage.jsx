import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, calculatorSchema, faqSchema } from "@/components/seo/schema";
import CalcSection from "@/components/calculators/CalcSection";
import CalcTable from "@/components/calculators/CalcTable";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";
import AddToCalendar from "@/components/calendar/AddToCalendar";
import Entries from "@/components/calendar/Entries";
import MonthView from "@/components/calendar/MonthView";
import SetAside from "@/components/calendar/SetAside";
import TaxDates from "@/components/calendar/TaxDates";
import YearStage from "@/components/calendar/YearStage";
import BudgetStrip from "@/components/plan/BudgetStrip";
import PlanBanner from "@/components/plan/PlanBanner";
import { green, ink, muted } from "@/components/plan/styles";
import { currencies } from "@/data/currencies";
import { TAX_TABLE } from "@/data/taxDatesIndia";
import { useSettings } from "@/context/SettingsContext";
import { loadPlan as loadBudget } from "@/services/tools/budgetPlan";
import {
  budgetNews,
  deletePlan,
  examplePlan,
  loadPlan,
  milestones,
  needsMonth,
  savePlan,
  starterPlan,
  sumUp,
  taxIn,
  withBudget,
} from "@/services/tools/moneyCalendar";
import { monthName, thisMonth } from "@/services/tools/months";
import { trackEvent } from "@/lib/analytics";
import { formatCurrency } from "@/utils/currency";

const PATH = "/money-calendar";
const link = "font-semibold underline decoration-current/30 underline-offset-4";

const FAQ_ITEMS = [
  { q: "What is a money calendar?", a: "It's a calendar of your own money: when your pay arrives, when each bill is due, and which months cost more than usual. It isn't a calendar of stock market or economic events." },
  { q: "How is the amount to set aside worked out?", a: "It takes every bill in the next 12 months that doesn't come monthly, and finds the smallest equal amount that covers each one by the time it's due, starting this month. A bill that's close needs more each month than one that's far away. Money you've already put aside is counted first." },
  { q: "Will FINAIW remind me?", a: "Not directly. Your dates stay in your browser, so we have no way to message you. Add them to your phone or computer calendar with one file, and that calendar reminds you." },
  { q: "Do I have to type my bills again if I use the Budget Planner?", a: "No. If you've saved a budget on this device, one button brings in your pay and every item. A budget doesn't know dates, so you then pick the day, and the month for yearly bills. If your budget changes later, the calendar offers the new amounts and keeps your dates." },
  { q: "How is this different from the Budget Planner?", a: "The Budget Planner shows an average month: how much goes to needs, wants and savings. This shows real months, so you can see that one of them has the insurance, the school fees and the holiday in it." },
  { q: "Is my calendar stored or shared?", a: "It's saved only in this browser, on this device, and isn't sent to FINAIW or anyone else. The calendar file you download leaves the amounts out. Clearing your browser deletes the calendar, and you can delete it yourself with Start over or from Settings." },
];

const EASY_TO_FORGET = [
  ["Insurance premiums", "Yearly", "Missing one can end the cover"],
  ["School or college fees", "Every 3 or 6 months", "Often the biggest bill of the year"],
  ["Festivals and gifts", "Yearly", "The month is known well ahead"],
  ["Car service and insurance", "Yearly", "Usually due in the same month"],
  ["Property tax, society dues", "Yearly", "Some places give a discount for paying early"],
  ["Yearly subscriptions", "Yearly", "They renew by themselves, so check a week before"],
];

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default function MoneyCalendarPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(Math.round(v), currency, settings.compactNumbers);
  const symbol = (currencies.find((c) => c.code === currency) || currencies[0]).symbol;

  const [{ now, today }] = useState(() => ({ now: thisMonth(), today: new Date().getDate() }));
  const [saved, setSaved] = useState(loadPlan);
  const [example, setExample] = useState(() => ({ currency, plan: examplePlan(currency, now) }));
  const [canSave, setCanSave] = useState(true);
  const [picked, setPicked] = useState(null);
  const [budget] = useState(() => {
    const b = loadBudget(now);
    return b && (b.pay > 0 || b.items.some((i) => i.amount > 0)) ? b : null;
  });
  const [plans] = useState(() => milestones(now));
  const [hideNews, setHideNews] = useState(false);

  // The example follows the visitor's currency; their own amounts never change.
  if (example.currency !== currency) setExample({ currency, plan: examplePlan(currency, now) });

  const isExample = !saved;
  const plan = saved ?? example.plan;
  const sums = useMemo(() => sumUp(plan, now, today), [plan, now, today]);
  const { year } = sums;

  const own = (next) => {
    if (!saved) trackEvent("money_calendar_started");
    setSaved(next);
    setCanSave(savePlan(next));
  };
  const toEntries = () => document.getElementById("entries")?.scrollIntoView({ block: "start" });
  const fromBudget = () => {
    own(withBudget(saved ?? { ...starterPlan(now, currency), entries: [] }, budget, now));
    toEntries();
  };
  const startOwn = () => {
    if (budget) return fromBudget();
    own(starterPlan(now, currency));
    toEntries();
  };
  const startOver = () => {
    deletePlan();
    setSaved(null);
    setPicked(null);
  };

  const at = Math.max(0, year.findIndex((m) => m.month === (picked ?? sums.heaviest.month)));
  const open = year[at];
  const news = saved ? budgetNews(saved, budget) : null;
  const undated = saved ? needsMonth(saved) : [];
  const showTax = currency === "INR" || plan.tax.who !== "none";

  return (
    <div className="relative overflow-x-clip bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="Money Calendar: Plan Your Bills for the Year"
        description="Free money calendar: see your pay, bills and tax dates for the next 12 months, spot the heavy month, and know how much to set aside for it. No signup."
        path={PATH}
        keywords="money calendar, financial calendar, bill calendar, bill planner, yearly expense planner, sinking fund calculator"
        jsonLd={[
          calculatorSchema({ name: "Money Calendar", description: "See 12 months of pay, bills and dates, find the heaviest month, and work out how much to set aside each month.", path: PATH }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Money Calendar", path: PATH },
          ]),
          faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12">
        <Link to="/tools" className={`inline-flex rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}>
          Tools · calendar
        </Link>
        <h1 className={`font-display mt-4 text-[38px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px] ${ink}`}>
          Money calendar: <span className={green}>no more surprise months</span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
          See your pay, your bills and the big dates for the next 12 months. Find the heavy month now, and set a little aside before it comes.
        </p>

        <PlanBanner isExample={isExample} canSave={canSave} what="bills and dates" noun="calendar" onStart={startOwn} onReset={startOver} />
        {isExample && budget && (
          <BudgetStrip title="Your saved budget can fill this in" note="Your pay and every item come across. You add the dates." actions={[{ label: "Use my budget", onClick: fromBudget }]} />
        )}
        {news && !hideNews && news.added + news.changed > 0 && (
          <BudgetStrip
            title={news.changed > 0 ? "Your budget has changed" : `Your budget has ${plural(news.added, "item", "items")} that ${news.added === 1 ? "isn't" : "aren't"} here`}
            note={[news.changed > 0 && `${plural(news.changed, "amount is", "amounts are")} different.`, news.changed > 0 && news.added > 0 && `${plural(news.added, "item isn't", "items aren't")} here.`, "The dates you've set stay as they are."].filter(Boolean).join(" ")}
            actions={[{ label: "Update from my budget", onClick: fromBudget }, { label: "Not now", onClick: () => setHideNews(true) }]}
          />
        )}
        {undated.length > 0 && (
          <p role="status" className="mt-4 rounded-2xl border border-[#b45309]/40 bg-[#fdf6e3] px-5 py-3.5 text-[14px] leading-6 text-[#111814] dark:border-[#f2c14e]/40 dark:bg-[#231d0c] dark:text-[#eef1ec]">
            <strong>Which month?</strong> {undated.map((e) => e.name || "Unnamed").join(", ")} {undated.length === 1 ? "isn't" : "aren't"} on the calendar yet.{" "}
            <button type="button" onClick={toEntries} className={`font-semibold underline underline-offset-4 ${green}`}>Pick the month</button>
          </p>
        )}

        <YearStage sums={sums} picked={open.month} onPick={setPicked} fmt={fmt} />
        <MonthView
          data={open}
          taxes={taxIn(plan.tax, open.month)}
          plans={plans.filter((p) => p.month === open.month)}
          now={now}
          today={today}
          onMove={(by) => setPicked(year[at + by].month)}
          canBack={at > 0}
          canNext={at < year.length - 1}
          fmt={fmt}
        />
        <Entries
          plan={plan}
          now={now}
          symbol={symbol}
          onEntry={(id, patch) => own({ ...plan, entries: plan.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)) })}
          onRemove={(id) => own({ ...plan, entries: plan.entries.filter((e) => e.id !== id) })}
          onAdd={(kind, name) => own({ ...plan, entries: [...plan.entries, { id: `n_${Date.now()}`, kind, name, amount: 0, every: 1, month: now, day: 0, budgetId: null }] })}
        />
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          <SetAside plan={plan} sums={sums} today={today} symbol={symbol} fmt={fmt} onPot={(pot) => own({ ...plan, pot })} />
          <div className="space-y-6">
            <AddToCalendar plan={plan} now={now} today={today} isExample={isExample} />
            {showTax && <TaxDates tax={plan.tax} months={year.map((m) => m.month)} today={today} onChange={(tax) => (saved ? own({ ...plan, tax }) : setExample({ currency, plan: { ...plan, tax } }))} />}
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-[860px]">
          <CalcSection title="Why does one month always go wrong?">
            <p>
              Usually it isn&apos;t overspending. It&apos;s a bill you knew about, landing in a month you didn&apos;t plan for. In the example above, a usual
              month costs {fmt(sumUp(example.plan, now, today).usual)}, but {monthName(sumUp(example.plan, now, today).heaviest.month)} costs {fmt(sumUp(example.plan, now, today).heaviest.out)}.
              Putting a small amount away every month turns that jump into a number you don&apos;t notice. Some people call this a sinking fund.
            </p>
          </CalcSection>
          <CalcSection title="Which bills are easy to forget?">
            <CalcTable caption="Look through last year's bank statement for these" columns={["Bill", "How often", "Why it matters"]} rows={EASY_TO_FORGET} />
          </CalcSection>
          {currency === "INR" && (
            <CalcSection title="When are India's income tax dates?">
              <CalcTable caption="For individuals, under the Income-tax Act, 2025" columns={["Every year", "What", "Who"]} rows={TAX_TABLE} />
              <p>Returns are for the year that ended on 31 March. Advance tax is for the year you&apos;re in. The government sometimes extends a date, so check before you rely on one.</p>
            </CalcSection>
          )}
          <CalcSection title="What next?">
            <p>
              If a usual month already uses all your income, start with the <Link to="/budget-planner" className={link}>Budget Planner</Link>. If the heavy month is
              something you&apos;re looking forward to, give it its own plan in the <Link to="/financial-goal-planner" className={link}>Goal Planner</Link>. And if a
              surprise would still go on a card, build an <Link to="/emergency-fund-calculator" className={link}>emergency fund</Link> first.
            </p>
          </CalcSection>
          <p className={`mt-8 text-[12.5px] leading-5 ${muted}`}>For education only. Check due dates with your bank, insurer or tax office.</p>
          <VerdictFAQ items={FAQ_ITEMS} className="mt-14" />
        </div>
      </div>
    </div>
  );
}
