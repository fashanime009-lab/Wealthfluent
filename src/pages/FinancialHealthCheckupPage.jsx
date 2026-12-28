import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, calculatorSchema, faqSchema } from "@/components/seo/schema";
import CalcSection from "@/components/calculators/CalcSection";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";
import HealthHistory from "@/components/health/HealthHistory";
import HealthMonths from "@/components/health/HealthMonths";
import HealthInputs from "@/components/health/HealthInputs";
import HealthNext from "@/components/health/HealthNext";
import HealthStage from "@/components/health/HealthStage";
import BudgetStrip from "@/components/plan/BudgetStrip";
import PlanLevers from "@/components/plan/PlanLevers";
import { card, green, ink, muted } from "@/components/plan/styles";
import { inYears } from "@/components/plan/time";
import { currencies } from "@/data/currencies";
import { HEALTH_PROFILE } from "@/data/toolExamples";
import { useSettings } from "@/context/SettingsContext";
import { amountsOf, computeFinancialHealth, getCheckups, getFinancialProfile, healthLevel, removeCheckup, saveFinancialProfile } from "@/engine/financialProfile";
import { checkupPatch, matchesCheckup, myBudget } from "@/services/tools/budgetLink";
import { EMPTY, forecast, fullMarks, isReady } from "@/services/tools/healthPlan";
import { monthName, thisMonth } from "@/services/tools/months";
import { trackEvent } from "@/lib/analytics";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";

const FAQ_ITEMS = [
  {
    q: "Where does the 0-100 score come from?",
    a: "Four parts, 25 points each: how much of your income you save, how many months your emergency fund covers, how much of your income goes on loan payments, and your net worth compared with a year's income. The exact rules are on this page.",
  },
  {
    q: "Is my data saved anywhere?",
    a: "Only in your browser, and only when you press Save. Your score is worked out on your device, and nothing you type is sent to FINAIW or anyone else. Saved checkups won't appear on your other devices. You can delete them one by one here, or all at once from Settings.",
  },
  {
    q: "What does debt-to-income mean in this score?",
    a: "Your monthly loan payments (home, car, personal loans and cards) as a share of your monthly income after tax. At 20% or less you get full marks, and the points fall steadily to 0 at 50%. If you don't enter your payments, the score uses the total you owe against a year's income instead, which is harsher on long loans such as a home loan.",
  },
  {
    q: "Can I see my money in and out for each month?",
    a: "Yes. Record your months in the Budget Planner, and this page lists money in, money out, needs, wants, savings and what's left for each one, with totals for the year.",
  },
  {
    q: "How often should I check my financial health?",
    a: "Every three months is plenty, and after any big change such as a new job, a new loan or a large purchase. The direction of each part tells you more than the score on any one day.",
  },
  {
    q: "Why does net worth need 3x income to score full marks?",
    a: "It's a marker of a solid cushion, not a rule. Most people reach it, if they do, in the middle or later part of their career, so a low mark here is normal when you're young. It's one part of four, and it grows as you save.",
  },
];

const exampleProfile = (currency) =>
  Object.fromEntries(Object.entries(HEALTH_PROFILE).map(([key, rupees]) => [key, exampleAmount(rupees, currency)]));

// A round step for amounts in this currency: 500 rupees, 50 dollars.
const stepFor = (currency) => Math.max(1, exampleAmount(500, currency));

// What each part would add at full marks, worked out on the whole score.
function findLevers({ profile, score, fmt, step, onTry }) {
  const changes = fullMarks(profile, step);
  const left = profile.monthlyIncome - profile.monthlyExpenses;
  const lever = (change, label, note) => {
    if (!change?.patch) return null;
    const after = computeFinancialHealth({ ...profile, ...change.patch }).score;
    return after > score ? { gain: after - score, label, result: `Score ${after}, up ${after - score}`, note, apply: () => onTry({ label, patch: change.patch }) } : null;
  };
  return [
    lever(
      changes.emergency,
      `Fill the emergency fund to ${fmt(changes.emergency?.target)}`,
      left > 0 ? `${fmt(changes.emergency?.more)} to go, about ${inYears(Math.ceil(changes.emergency?.more / left))} at your current saving.` : `${fmt(changes.emergency?.more)} to go.`
    ),
    lever(changes.debt, `Get loan payments down to ${fmt(changes.debt?.target)} a month`, "By clearing one loan, for example. The money it frees counts as saved."),
    lever(changes.savings, `Spend ${fmt(changes.savings?.less)} a month less`, "That leaves 20% of your income to save."),
  ]
    .filter(Boolean)
    .sort((a, b) => b.gain - a.gain);
}

export default function FinancialHealthCheckupPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(v, currency, settings.compactNumbers);
  const symbol = (currencies.find((c) => c.code === currency) || currencies[0]).symbol;
  const step = stepFor(currency);

  const [now] = useState(() => thisMonth());
  const [checkups, setCheckups] = useState(getCheckups);
  const [own, setOwn] = useState(() => {
    const saved = getFinancialProfile();
    if (saved && typeof saved === "object") return amountsOf(saved);
    // Nothing saved yet: start from the budget rather than the example.
    const mine = myBudget();
    return mine && { ...EMPTY, ...checkupPatch(mine) };
  });
  const [example, setExample] = useState(() => ({ currency, profile: exampleProfile(currency) }));
  const [failed, setFailed] = useState(false);
  const [budget] = useState(myBudget);
  const [trying, setTrying] = useState(null);
  const [at, setAt] = useState(0);

  // The example follows the visitor's currency; their own amounts never change.
  if (example.currency !== currency) setExample({ currency, profile: exampleProfile(currency) });

  const isExample = !own;
  const profile = own ?? example.profile;
  const ready = isReady(profile);

  const change = (patch) => {
    if (own) setOwn({ ...own, ...patch });
    else setExample({ currency, profile: { ...profile, ...patch } });
    setTrying(null);
    setAt(0);
    setFailed(false);
  };
  const start = () => {
    setOwn(EMPTY);
    setTrying(null);
    setAt(0);
    trackEvent("health_checkup_started");
    document.querySelector("#checkup-numbers input")?.focus();
  };
  const useBudget = () => {
    setOwn({ ...(own ?? EMPTY), ...checkupPatch(budget, own) });
    setTrying(null);
    setAt(0);
    setFailed(false);
    trackEvent("health_checkup_from_budget");
    document.getElementById("checkup-numbers")?.scrollIntoView({ block: "start" });
  };
  const save = () => {
    const stored = saveFinancialProfile(profile);
    setFailed(!stored);
    if (!stored) return;
    setCheckups(getCheckups());
    trackEvent("health_checkup_saved");
  };
  const tryOut = (next) => {
    setTrying(next);
    setAt(0);
    // Beside the page on a wide screen, but above it on a phone.
    if (window.innerWidth < 1024) document.getElementById("checkup-score")?.scrollIntoView({ block: "start" });
  };

  const fromBudget = budget && !isExample && matchesCheckup(budget, profile);

  const thisCheckup = checkups.find((c) => c.month === now);
  const dirty = !thisCheckup || Object.keys(EMPTY).some((key) => thisCheckup[key] !== profile[key]);
  // Compared with the last checkup from an earlier month.
  const last = isExample ? null : (checkups.filter((c) => c.month < now).at(-1) ?? null);

  const months = useMemo(() => (ready ? forecast(trying ? { ...profile, ...trying.patch } : profile) : null), [profile, ready, trying]);
  const score = ready ? computeFinancialHealth(profile).score : 0;
  const levers = ready ? findLevers({ profile, score, fmt, step, onTry: tryOut }) : [];

  return (
    <div className="relative overflow-x-clip bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="Financial Health Checkup: Your Score Out of 100"
        description="Get a financial health score out of 100 from your savings, emergency fund, debt and net worth, with your money in and out for every month. Free."
        path="/financial-health-checkup"
        keywords="financial health score, financial checkup, financial wellness score, personal finance score calculator"
        jsonLd={[
          calculatorSchema({ name: "Financial Health Checkup", description: "A financial health score out of 100 from savings, emergency fund, debt and net worth.", path: "/financial-health-checkup" }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Financial Health Checkup", path: "/financial-health-checkup" },
          ]),
          faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12">
        <Link
          to="/tools"
          className={`inline-flex rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}
        >
          Tools · health
        </Link>
        <h1 className={`font-display mt-4 text-[38px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px] ${ink}`}>
          Financial health checkup: <span className={green}>what&apos;s holding you up</span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
          Six rough numbers give you a score out of 100, the one thing to do next, and where you&apos;re heading. Save it, come back in three
          months and see what moved.
        </p>

        {isExample && (
          <div className={`mt-6 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-3.5 ${card}`}>
            <p className={`text-[14px] leading-6 ${ink}`}>
              <strong>This is an example.</strong> Change anything to see how it works, then use your own numbers.
            </p>
            <button type="button" onClick={start} className="h-10 rounded-full bg-[#047857] px-5 text-[14px] font-bold text-white transition hover:bg-[#065f46]">
              Check my own
            </button>
          </div>
        )}

        {budget && (
          <BudgetStrip
            matched={fromBudget}
            title={
              fromBudget
                ? "These numbers match your budget."
                : `Your budget has ${fmt(budget.income)} coming in and ${fmt(budget.spending)} going out a month${budget.loans > 0 ? `, with ${fmt(budget.loans)} of loan payments` : ""}${budget.owed > 0 ? ` and ${fmt(budget.owed)} owed` : ""}.`
            }
            note={
              budget.unclear && !(!isExample && profile.monthlyDebtPayments > budget.loans)
                ? `If "${budget.unclear}" is a loan, add it to loan payments yourself.`
                : "Check the totals: add anything your budget doesn't have, like property."
            }
            actions={fromBudget ? [] : [{ label: "Use my budget numbers", onClick: useBudget }]}
          />
        )}

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div id="checkup-score" className="scroll-mt-20 lg:order-2 lg:sticky lg:top-[88px]">
            {ready ? (
              <HealthStage
                months={months}
                month={now}
                last={last}
                trying={trying && { label: trying.label, clear: () => setTrying(null) }}
                real={score}
                at={Math.min(at, months.length - 1)}
                setAt={setAt}
                fmt={fmt}
              />
            ) : (
              <section className="rounded-3xl bg-[radial-gradient(560px_320px_at_88%_6%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-7 sm:p-9">
                <p className="font-display text-[34px] font-extrabold leading-tight tracking-[-0.02em] text-[#34d399]">Two numbers to start</p>
                <p className="mt-3 max-w-[46ch] text-[15px] leading-7 text-[#eef1ec]/75">
                  Add what comes in and what goes out each month, and your score appears here. The other four make it complete.
                </p>
              </section>
            )}
          </div>

          <div id="checkup-numbers" className="scroll-mt-24 space-y-6 lg:order-1">
            <HealthInputs
              profile={profile}
              onChange={change}
              symbol={symbol}
              isExample={isExample}
              ready={ready}
              dirty={dirty}
              savedOn={monthName(now)}
              failed={failed}
              onSave={save}
              onStart={start}
            />
          </div>
        </div>

        <HealthMonths now={now} currency={currency} fmt={fmt} />

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          {ready && <HealthNext profile={profile} last={last} fmt={fmt} step={step} />}
          {ready && <PlanLevers title="What would raise your score" intro="Each one taken to full marks. Try it to see the building change; your numbers stay as they are." levers={levers} />}
          <div className="min-w-0 lg:col-span-2">
            <HealthHistory checkups={checkups} now={now} fmt={fmt} onRemove={(month) => setCheckups(removeCheckup(month))} />
          </div>
        </div>

        <div className="mx-auto max-w-[860px]">
          <Methodology />
          <HealthGuide />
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
      <ul className={`mt-2 list-disc space-y-1 pl-5 text-[13.5px] leading-6 ${muted}`}>
        <li>Saving: 5 points if you break even, rising to 25 at 20% of your income. Nothing if you spend more than you earn.</li>
        <li>Emergency fund: rises evenly to 25 points at 6 months of spending.</li>
        <li>Debt: 25 points when loan payments are 20% of your income or less, falling evenly to 0 at 50%.</li>
        <li>Net worth: rises evenly to 25 points at 3 times a year&apos;s income.</li>
      </ul>
      <p className={`mt-3 text-[13.5px] leading-6 ${muted}`}>
        60 or more is good and 80 or more is excellent. When you play the months forward, what you have left each month fills the emergency fund
        first and then adds to savings. Growth, interest and loans being paid off aren&apos;t counted. The score uses common rules of thumb. It
        isn&apos;t a credit score or personal financial advice.
      </p>
    </div>
  );
}

// The starting numbers this page opens with, scored by the real engine so
// the worked example below always matches what the tool shows.
const EXAMPLE_PROFILE = exampleProfile("INR");
const EXAMPLE_HEALTH = computeFinancialHealth(EXAMPLE_PROFILE);

function HealthGuide() {
  const { settings } = useSettings();
  const inr = (v) => formatCurrency(exampleAmount(v, settings.currency), settings.currency);
  const [savings, emergency, debt, netWorth] = EXAMPLE_HEALTH.breakdown;
  const level = healthLevel(EXAMPLE_HEALTH.score);

  return (
    <div className="mt-14 space-y-10">
      <CalcSection title="What each part of the score tells you">
        <p>
          <strong>Savings rate</strong> is the share of your monthly income left after expenses.
          It's the engine behind everything else: a high savings rate builds your emergency fund,
          pays down debt and grows net worth. Saving 20% or more of what you earn scores full marks.
        </p>
        <p>
          <strong>Emergency fund</strong> is how many months of expenses you could cover with cash
          set aside for surprises such as a job loss or a hospital bill. Six months scores full
          marks. Below that, the score falls in proportion.
        </p>
        <p>
          <strong>Debt-to-income</strong> is the share of your monthly income that goes on loan
          payments. It shows how much of your pay is already spoken for before you spend anything.
        </p>
        <p>
          <strong>Net worth</strong> is everything you own minus everything you owe, compared with
          your annual income. Reaching three times your annual income scores full marks. Early in a
          career it's normal to be well below that.
        </p>
      </CalcSection>

      <CalcSection title="A worked example">
        <p>
          The checkup opens with an example: {inr(EXAMPLE_PROFILE.monthlyIncome)} monthly income,{" "}
          {inr(EXAMPLE_PROFILE.monthlyExpenses)} going out, of which {inr(EXAMPLE_PROFILE.monthlyDebtPayments)} is loan payments, {inr(EXAMPLE_PROFILE.emergencyFundAmount)}{" "}
          in an emergency fund, {inr(EXAMPLE_PROFILE.totalAssets)} in assets and{" "}
          {inr(EXAMPLE_PROFILE.totalLiabilities)} in loans. That person saves {savings.value} of
          their income ({savings.score}/25), has {EXAMPLE_HEALTH.emergencyMonths.toFixed(1)} months of
          expenses saved ({emergency.score}/25), spends {debt.value} of income on loans ({debt.score}/25) and gets{" "}
          {netWorth.score}/25 for net worth. The total is {EXAMPLE_HEALTH.score}/100: {level.label}.
        </p>
        <p>
          Their savings habit is already strong. The quickest gain is topping up the emergency fund
          to six months of expenses. Net worth is the lowest part, but it takes years, and it grows
          by itself while they keep saving.
        </p>
      </CalcSection>

      <CalcSection title="How to raise your score">
        <p>
          Start with the step the checkup suggests. It puts safety first: a monthly shortfall, then
          an empty emergency fund, then heavy loans, and only then building wealth. If your emergency fund is short, park a fixed amount in a savings account or liquid
          fund every month until it covers six months; the{" "}
          <Link to="/emergency-fund-calculator" className="font-semibold underline decoration-current/30 underline-offset-2">
            emergency fund calculator
          </Link>{" "}
          gives you a target. If debt is high, clear the most expensive loans first with the{" "}
          <Link to="/debt-payoff-planner" className="font-semibold underline decoration-current/30 underline-offset-2">
            debt payoff planner
          </Link>
          . If your savings rate is low, look at your three biggest monthly expenses before cutting
          small ones.
        </p>
        <p>
          Net worth improves on its own once the other three are healthy. Track it every few months
          with the{" "}
          <Link to="/networth-calculator" className="font-semibold underline decoration-current/30 underline-offset-2">
            net worth calculator
          </Link>{" "}
          and see where you stand worldwide with the{" "}
          <Link to="/net-worth-percentile" className="font-semibold underline decoration-current/30 underline-offset-2">
            global net worth percentile
          </Link>
          . For the habits behind a high savings rate, read{" "}
          <Link to="/blog/build-wealth-on-an-average-salary" className="font-semibold underline decoration-current/30 underline-offset-2">
            the janitor who died with $8 million
          </Link>
          . Once your base is solid, the{" "}
          <Link to="/investment-risk-analyzer" className="font-semibold underline decoration-current/30 underline-offset-2">
            investment risk analyzer
          </Link>{" "}
          uses this same score to suggest how much investment risk you can afford.
        </p>
      </CalcSection>
    </div>
  );
}
