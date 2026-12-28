import { useCallback, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, calculatorSchema, faqSchema } from "@/components/seo/schema";
import CalcSection from "@/components/calculators/CalcSection";
import CalcTable from "@/components/calculators/CalcTable";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";
import AccountLine from "@/components/calendar/AccountLine";
import AddToCalendar from "@/components/calendar/AddToCalendar";
import Answer from "@/components/calendar/Answer";
import DayPanel, { PlanDates } from "@/components/calendar/DayPanel";
import EntryForm from "@/components/calendar/EntryForm";
import EntryList from "@/components/calendar/EntryList";
import MonthTotals from "@/components/calendar/MonthTotals";
import MonthGrid from "@/components/calendar/MonthGrid";
import SetAside from "@/components/calendar/SetAside";
import Setup from "@/components/calendar/Setup";
import TaxDates from "@/components/calendar/TaxDates";
import YearBoard from "@/components/calendar/YearBoard";
import { KIND, TAX_COLOR } from "@/components/calendar/kinds";
import Sheet from "@/components/goals/Sheet";
import { Pills } from "@/components/plan/StageParts";
import BudgetStrip from "@/components/plan/BudgetStrip";
import PlanBanner from "@/components/plan/PlanBanner";
import { green, ink, muted, stage } from "@/components/plan/styles";
import { currencies } from "@/data/currencies";
import { TAX_TABLE } from "@/data/taxDatesIndia";
import { useSettings } from "@/context/SettingsContext";
import { loadPlan as loadBudget } from "@/services/tools/budgetPlan";
import { dueOn, exampleCalendar, isStale, localDate, outlook, togglePaid } from "@/services/tools/cashFlow";
import {
  MAX_ENTRIES,
  budgetNews,
  dayIn,
  deletePlan,
  emptyPlan,
  loadPlan,
  milestones,
  needsMonth,
  savePlan,
  sumUp,
  taxIn,
  syncBudget,
  withBudget,
} from "@/services/tools/moneyCalendar";
import { addMonths, monthName } from "@/services/tools/months";
import { trackEvent } from "@/lib/analytics";
import { formatCurrency } from "@/utils/currency";

const PATH = "/money-calendar";
const link = "font-semibold underline decoration-current/30 underline-offset-4";

const FAQ_ITEMS = [
  { q: "What is a money calendar?", a: "It's a calendar of your own money: when your pay arrives, when each bill is due, and which months cost more than usual. It isn't a calendar of stock market or economic events." },
  { q: "How is \"free to spend\" worked out?", a: "It takes the balance you typed in, removes every dated bill and saving due before your next payday, and shows what's left. Everyday spending like groceries comes out of that amount, so it isn't removed first. If you haven't given a payday, it looks 30 days ahead." },
  { q: "Do you connect to my bank?", a: "No. You type your balance yourself, and it stays in this browser. When you come back within a month, the calendar carries it forward using your bills and pay, and you can correct it in one tap." },
  { q: "How is the amount to set aside worked out?", a: "It takes every bill in the next 12 months that doesn't come monthly, and finds the smallest equal amount that covers each one by the time it's due, starting this month. A bill that's close needs more each month than one that's far away. Money you've already put aside is counted first." },
  { q: "Will FINAIW remind me?", a: "Not directly. Your dates stay in your browser, so we have no way to message you. Add them to your phone or computer calendar with one file, and that calendar reminds you." },
  { q: "Do I have to type my bills again if I use the Budget Planner?", a: "No. If you've saved a budget on this device, your pay and every item are already here. A budget doesn't know dates, so you pick the day, and the month for yearly bills. If an amount changes in your budget later, it changes here too and keeps its date." },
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

  const [today] = useState(() => localDate());
  const now = today.slice(0, 7);
  const dayNumber = Number(today.slice(8));
  const [example, setExample] = useState(() => ({ currency, plan: exampleCalendar(currency, today) }));
  const [canSave, setCanSave] = useState(true);
  const [picked, setPicked] = useState(today);
  const [month, setMonth] = useState(now);
  const [view, setView] = useState("month");
  // The slide-in panel: null, { setup } or { entry, isNew }.
  const [sheet, setSheet] = useState(null);
  const [budget] = useState(() => {
    const b = loadBudget(now);
    return b && (b.pay > 0 || b.items.some((i) => i.amount > 0)) ? b : null;
  });
  // With a budget, the calendar starts from it rather than the example.
  const fresh = () => budget && { ...withBudget(emptyPlan(), budget, now), tax: { who: currency === "INR" ? "salary" : "none", advance: false } };
  const [saved, setSaved] = useState(() => {
    const plan = loadPlan();
    return plan ? syncBudget(plan, budget) : fresh();
  });
  const [plans] = useState(() => milestones(now));
  const [hideNews, setHideNews] = useState(false);
  const board = useRef(null);
  const closeSheet = useCallback(() => setSheet(null), []);

  // The example follows the visitor's currency; their own amounts never change.
  if (example.currency !== currency) setExample({ currency, plan: exampleCalendar(currency, today) });

  const isExample = !saved;
  const plan = saved ?? example.plan;
  const sums = useMemo(() => sumUp(plan, now, dayNumber), [plan, now, dayNumber]);
  const look = useMemo(() => outlook(plan, today), [plan, today]);
  const balances = useMemo(() => look.days && Object.fromEntries(look.days.map((d) => [d.date, d.balance])), [look]);
  const { year, heaviest } = sums;
  const biggest = Math.max(1, ...year.flatMap((m) => Object.values(m.items.filter((e) => e.day > 0).reduce((days, e) => ({ ...days, [e.day]: (days[e.day] ?? 0) + e.amount }), {}))));

  const own = (next) => {
    if (!saved) trackEvent("money_calendar_started");
    setSaved(next);
    setCanSave(savePlan(next));
  };
  // Ticks, balances and tax choices on the example stay on the example.
  const change = (next) => (saved ? own(next) : setExample({ currency, plan: next }));

  const show = (date) => {
    setPicked(date);
    setMonth(date.slice(0, 7));
    setView("month");
  };
  const openDay = (date) => {
    show(date);
    board.current?.scrollIntoView({ block: "start" });
  };
  const startOwn = () => setSheet({ setup: budget ? withBudget(emptyPlan(), budget, now).entries : [] });
  const finishSetup = (entries, balance) => {
    own({ ...emptyPlan(), entries, balance, tax: { who: currency === "INR" ? "salary" : "none", advance: false } });
    setSheet(null);
    show(today);
    window.scrollTo({ top: 0 });
  };
  const startOver = () => {
    deletePlan();
    setSaved(fresh());
    setExample({ currency, plan: exampleCalendar(currency, today) });
    show(today);
  };
  const addOn = (date) => (isExample ? startOwn() : setSheet({ isNew: true, entry: { id: `n_${Date.now()}`, name: "", kind: "out", amount: 0, every: 1, month: date.slice(0, 7), day: Number(date.slice(8)), budgetId: null } }));
  const edit = (entry) => (isExample ? startOwn() : setSheet({ entry: plan.entries.find((e) => e.id === entry.id) }));
  const saveEntry = (entry) => {
    own({ ...plan, entries: sheet.isNew ? [...plan.entries, entry] : plan.entries.map((e) => (e.id === entry.id ? entry : e)) });
    setSheet(null);
    if (entry.day && entry.every !== 1) show(`${entry.month}-${String(dayIn(entry, entry.month)).padStart(2, "0")}`);
  };

  const at = Math.max(0, year.findIndex((m) => m.month === month));
  const open = year[at];
  const taxes = taxIn(plan.tax, open.month);
  const move = (by) => {
    const to = addMonths(open.month, by);
    show(to === now ? today : `${to}-01`);
  };
  const news = saved ? budgetNews(saved, budget) : null;
  const noDates = saved && !saved.entries.some((e) => e.day > 0) && saved.entries.some((e) => e.budgetId);
  const undated = saved && !noDates ? needsMonth(saved) : [];
  const showTax = currency === "INR" || plan.tax.who !== "none";
  const full = plan.entries.length >= MAX_ENTRIES;
  const usualExample = sumUp(example.plan, now, dayNumber);
  const arrow = "grid h-11 w-11 place-items-center rounded-full border border-white/15 text-[#eef1ec] transition enabled:hover:bg-white/10 disabled:opacity-30";

  return (
    <div className="relative overflow-x-clip bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="Money Calendar: What Can I Spend Before Payday?"
        description="Free money calendar: see every bill and payday on its date, what's free to spend until payday, and the day your account gets tight. No bank link or signup."
        path={PATH}
        keywords="money calendar, financial calendar, cash flow calendar, how much can i spend until payday, bill calendar, bill planner, yearly expense planner, sinking fund calculator"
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
          Money calendar: <span className={green}>see tight days coming</span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
          Every payday and bill on its date. Know what you can spend today, what&apos;s due next, and which month will hurt, while there&apos;s time to fix it.
        </p>

        <PlanBanner isExample={isExample} canSave={canSave} what="pay and bills" noun="calendar" onStart={startOwn} onReset={startOver} />
        {news && !hideNews && news.added + news.changed > 0 && (
          <BudgetStrip
            title={news.changed > 0 ? "Your budget has changed" : `Your budget has ${plural(news.added, "item", "items")} that ${news.added === 1 ? "isn't" : "aren't"} here`}
            note={[news.changed > 0 && `${plural(news.changed, "amount is", "amounts are")} different.`, news.changed > 0 && news.added > 0 && `${plural(news.added, "item isn't", "items aren't")} here.`, "The dates you've set stay as they are."].filter(Boolean).join(" ")}
            actions={[{ label: "Update from my budget", onClick: () => own(withBudget(saved, budget, now)) }, { label: "Not now", onClick: () => setHideNews(true) }]}
          />
        )}
        {noDates && (
          <BudgetStrip
            title="Your pay, needs, wants and savings are here, from your budget."
            note="Add the dates, and this shows what's free to spend and which day gets tight. Yearly bills appear once they have a month."
            actions={[{ label: "Add the dates", onClick: () => setSheet({ setup: saved.entries }) }]}
          />
        )}
        {undated.length > 0 && (
          <p role="status" className="mt-4 rounded-2xl border border-[#b45309]/40 bg-[#fdf6e3] px-5 py-3.5 text-[14px] leading-6 text-[#111814] dark:border-[#f2c14e]/40 dark:bg-[#231d0c] dark:text-[#eef1ec]">
            <strong>Which month?</strong> {undated.map((e) => e.name || "Unnamed").join(", ")} {undated.length === 1 ? "isn't" : "aren't"} on the calendar yet.{" "}
            <button type="button" onClick={() => setSheet({ entry: undated[0] })} className={`font-semibold underline underline-offset-4 ${green}`}>Pick the month</button>
          </p>
        )}

        <section aria-label="Your money today" className={`mt-6 ${stage}`}>
          <Answer
            key={isExample ? "example" : "own"}
            look={look}
            stale={isStale(plan, today)}
            balanceDate={plan.balance?.on}
            today={today}
            symbol={symbol}
            fmt={fmt}
            onBalance={(amount) => change({ ...plan, balance: { amount, on: today } })}
            onOpen={openDay}
          />
          <div ref={board} className="mt-7 scroll-mt-24 border-t border-white/10 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {view === "month" && <button type="button" className={arrow} disabled={at === 0} onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>}
                {view === "month" && <button type="button" className={arrow} disabled={at === year.length - 1} onClick={() => move(1)} aria-label="Next month"><ChevronRight size={18} /></button>}
                <h2 className="font-display ml-1 text-[24px] font-bold tracking-[-0.02em] text-[#eef1ec] sm:text-[28px]">{view === "month" ? monthName(open.month) : "Your next 12 months"}</h2>
              </div>
              <Pills options={[{ id: "month", label: "Month" }, { id: "year", label: "Whole year" }]} value={view} onChange={setView} label="Show" />
            </div>
            {view === "month" && <MonthTotals month={open} fmt={fmt} />}
            {view === "month" ? (
              <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
                <div className="-mx-3 min-w-0 sm:mx-0">
                  <MonthGrid plan={plan} month={open.month} today={today} picked={picked} taxes={taxes} balances={balances} onPick={setPicked} fmt={fmt} />
                  <ul className="mt-4 flex flex-wrap justify-center sm:justify-start gap-x-5 gap-y-1 text-[12.5px] text-[#eef1ec]/70">
                    {Object.values(KIND).map((k) => <li key={k.name} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: k.color }} />{k.name}</li>)}
                    {taxes.length > 0 && <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: TAX_COLOR }} />Tax date</li>}
                  </ul>
                </div>
                <div className="lg:pt-7">
                  <DayPanel
                    date={picked}
                    today={today}
                    items={dueOn(plan, picked)}
                    taxes={taxes.filter((t) => t.day === Number(picked.slice(8)))}
                    balance={balances?.[picked] ?? null}
                    full={full}
                    onTick={(entry) => change(togglePaid(plan, entry, picked, today))}
                    onEdit={edit}
                    onAdd={() => addOn(picked)}
                    fmt={fmt}
                  />
                  <PlanDates plans={plans.filter((p) => p.month === open.month)} />
                </div>
              </div>
            ) : (
              <div className="mt-5">
                {sums.aside.total > 0 && (
                  <p className="mb-4 max-w-[72ch] text-[14.5px] leading-6 text-[#eef1ec]/80">
                    <strong className="text-[#f2c14e]">{monthName(heaviest.month)} is the heavy one</strong>: {fmt(heaviest.out)} going out, against {fmt(sums.usual)} in a usual month.
                    {sums.aside.monthly > 0 && <> Set aside <strong className="text-[#34d399]">{fmt(sums.aside.monthly)} a month</strong> from now and every bigger bill is covered.</>}
                  </p>
                )}
                <p className="mb-3 text-[13px] text-[#eef1ec]/65">Taller blocks mean more money. Tap a month to open it.</p>
                <YearBoard plan={plan} year={year} today={today} heavy={sums.aside.total > 0 ? heaviest.month : null} biggest={biggest} onOpen={(m) => show(m === now ? today : `${m}-01`)} fmt={fmt} />
              </div>
            )}
          </div>
        </section>

        {look.days && <AccountLine key={isExample ? "example" : "own"} look={look} fmt={fmt} onOpen={openDay} />}
        <EntryList entries={plan.entries} full={full} onEdit={edit} onAdd={() => addOn(picked)} fmt={fmt} />
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          <SetAside plan={plan} sums={sums} today={dayNumber} symbol={symbol} fmt={fmt} onPot={(pot) => change({ ...plan, pot })} />
          <div className="space-y-6">
            <AddToCalendar plan={plan} now={now} today={dayNumber} isExample={isExample} />
            {showTax && <TaxDates tax={plan.tax} months={year.map((m) => m.month)} today={dayNumber} onChange={(tax) => change({ ...plan, tax })} />}
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-[860px]">
          <CalcSection title="Why does one month always go wrong?">
            <p>
              Usually it isn&apos;t overspending. It&apos;s a bill you knew about, landing in a month you didn&apos;t plan for. In our example, a usual
              month costs {fmt(usualExample.usual)}, but {monthName(usualExample.heaviest.month)} costs {fmt(usualExample.heaviest.out)}.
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

      <Sheet open={Boolean(sheet)} onClose={closeSheet} eyebrow="Money calendar" title={sheet?.setup ? "Make it yours" : sheet?.isNew ? "Add to your calendar" : sheet?.entry?.name || "Change it"}>
        {sheet?.setup && <Setup start={sheet.setup} now={now} today={today} symbol={symbol} fromBudget={sheet.setup.length > 0} onDone={finishSetup} />}
        {sheet?.entry && (
          <EntryForm
            key={sheet.entry.id}
            start={sheet.entry}
            isNew={sheet.isNew}
            now={now}
            symbol={symbol}
            onSave={saveEntry}
            onRemove={() => {
              own({ ...plan, entries: plan.entries.filter((e) => e.id !== sheet.entry.id) });
              setSheet(null);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}
