import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, calculatorSchema, faqSchema } from "@/components/seo/schema";
import CalcSection from "@/components/calculators/CalcSection";
import BudgetStrip from "@/components/plan/BudgetStrip";
import PlanBanner from "@/components/plan/PlanBanner";
import PlanLevers from "@/components/plan/PlanLevers";
import { card, green, ink, muted } from "@/components/plan/styles";
import MyInvestments from "@/components/risk/MyInvestments";
import CrashTest from "@/components/risk/CrashTest";
import RiskAnswers from "@/components/risk/RiskAnswers";
import RiskHoldings from "@/components/risk/RiskHoldings";
import RiskLimits from "@/components/risk/RiskLimits";
import RiskMixes from "@/components/risk/RiskMixes";
import RiskStage from "@/components/risk/RiskStage";
import { greenButton, stage } from "@/components/risk/stage";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";
import { currencies } from "@/data/currencies";
import { RISK_TEST } from "@/data/toolExamples";
import { useSettings } from "@/context/SettingsContext";
import { computeFinancialHealth, getFinancialProfile } from "@/engine/financialProfile";
import { checkupState, holdingsOf, investmentsOf, myBudget, saveItem } from "@/services/tools/budgetLink";
import { loadPlan as loadBudget } from "@/services/tools/budgetPlan";
import { thisMonth } from "@/services/tools/months";
import {
  LEVELS,
  LEVEL_HISTORY,
  QUESTIONS,
  YEARS_COUNT,
  CRASH_YEAR,
  blankTest,
  crashOn,
  syncHoldings,
  withHoldings,
  deleteTest,
  isComplete,
  leftToAnswer,
  limits,
  loadTest,
  saveTest,
} from "@/services/tools/riskPlan";
import { trackEvent } from "@/lib/analytics";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";

const FAQ_ITEMS = [
  {
    q: "What is the difference between risk willingness and risk capacity?",
    a: "Willingness, or risk tolerance, is how you behave when investments fall. Capacity is how big a fall your finances can take without forcing you to sell. This tool measures them separately, as Nerve and Money, and adds a third limit, Time: how soon you need the money.",
  },
  {
    q: "Why does the lowest limit decide, instead of an average?",
    a: "Because strength in one doesn't fix weakness in another. If you need the money in two years, being calm about losses won't bring the market back in time. If you have no emergency fund, you may have to sell at the bottom to pay bills, however patient you are.",
  },
  {
    q: "What would a crash like 2008 do to my investments?",
    a: `It depends on what they're in. In ${CRASH_YEAR}, US shares lost about ${Math.abs(Math.round(crashOn("shares")))}%, while 10-year US government bonds gained about ${Math.round(crashOn("bonds"))}%. Add your investments to the Budget Planner with what they're worth today, and this page shows the effect on each one. The next crash won't be the same.`,
  },
  {
    q: "Is the crash in the test real?",
    a: "Yes. It uses the actual yearly returns of large US shares, with dividends. We don't name the years until the end, because knowing how it turns out would change what you choose. The replays and the table use real yearly returns too.",
  },
  {
    q: "Is the example mix a recommendation?",
    a: "No. The mixes are round-number examples that show what each level of risk looks like. They don't know your taxes, your other goals or what you already own. Speak to a licensed adviser before acting on them. In India, that means one registered with SEBI.",
  },
  {
    q: "Is my data saved or shared?",
    a: "Your answers and holdings are saved only in this browser, on this device. They aren't sent to FINAIW or anyone else. You can delete them with Start over, or from Settings.",
  },
  {
    q: "How often should I check my risk level again?",
    a: "Once a year, and after a big change such as a new job, a child, a large loan or a goal getting close. Your mix also drifts by itself: after a good run for shares, you can hold much more in them than you planned.",
  },
];

const exampleTest = (currency) => ({
  ...RISK_TEST,
  amount: exampleAmount(RISK_TEST.amount, currency),
  holdings: Object.fromEntries(Object.entries(RISK_TEST.holdings).map(([key, rupees]) => [key, exampleAmount(rupees, currency)])),
});

// The cash question, answered from a saved health checkup.
function cushionFrom(profile) {
  if (!profile || !(profile.monthlyExpenses > 0)) return null;
  const months = computeFinancialHealth(profile).emergencyMonths;
  return [1, 3, 6].filter((m) => months >= m).length;
}

// Changes to the visitor's own situation that would lift the limit. Nerve is
// left out on purpose: nobody should be talked into feeling braver.
function findLevers({ answers, result, profile, onAnswer }) {
  const levers = [];
  let best = result.final;
  const add = (key, value, label, note) => {
    const after = limits({ ...answers, [key]: value }, profile);
    // Only what lifts it further than the easier changes before it.
    if (after.final > best) {
      best = after.final;
      levers.push({ label, result: `Up to ${LEVELS[after.final].mix.shares}% in shares, from ${LEVELS[result.final].mix.shares}%`, note, apply: () => onAnswer(key, value) });
    }
  };
  if (answers.cushion < 2) add("cushion", 2, "Build up 3 months of cash", "Then a bad year for shares won't make you sell to pay bills.");
  if (answers.cushion < 3) add("cushion", 3, "Build up 6 months of cash", "It matters most if your income varies or others rely on it.");
  best = result.final;
  if (answers.horizon < 4) {
    const next = answers.horizon + 1;
    add("horizon", next, `Give the money longer: ${QUESTIONS[0].options[next].toLowerCase()}`, "By moving the goal, or investing only the part you won't need soon.");
  }
  return levers;
}

// The budget reaches this tool through the health checkup, which adds the cash
// and loans a budget doesn't know.
const CHECKUP_STRIPS = {
  none: {
    title: "Your budget can help set your money limit.",
    note: "Do the health checkup first. Your budget fills in the monthly numbers, and you add your cash and loans.",
    actions: [{ label: "Do the checkup", to: "/financial-health-checkup" }],
  },
  old: {
    title: "Your budget and your health checkup don't match.",
    note: "This test uses the checkup. Update it, then come back for a limit that fits your budget.",
    actions: [{ label: "Update my checkup", to: "/financial-health-checkup" }],
  },
  same: { matched: true, title: "Your money limit uses your health checkup, which matches your budget." },
};

export default function InvestmentRiskAnalyzerPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(Math.round(v), currency, settings.compactNumbers);
  const symbol = (currencies.find((c) => c.code === currency) || currencies[0]).symbol;

  const [now] = useState(() => thisMonth());
  const [profile] = useState(() => getFinancialProfile());
  const [checkup] = useState(() => {
    const budget = myBudget();
    return budget && checkupState(budget);
  });
  const [budget, setBudget] = useState(() => loadBudget(now));
  const investments = investmentsOf(budget);
  const holdings = holdingsOf(budget);
  // A test of the money in the budget, or null when it doesn't know any.
  const fresh = () => {
    if (!holdings) return null;
    const cushion = cushionFrom(profile);
    const blank = blankTest(0);
    if (cushion !== null) blank.answers.cushion = cushion;
    return withHoldings(blank, holdings);
  };
  const [own, setOwn] = useState(() => {
    const test = loadTest();
    return test ? syncHoldings(test, holdings) : fresh();
  });
  const [example, setExample] = useState(() => ({ currency, test: exampleTest(currency) }));
  const [canSave, setCanSave] = useState(true);
  const [riding, setRiding] = useState(false);
  const [era, setEra] = useState("2008");
  const [at, setAt] = useState(99); // opens on the finished replay

  // The example follows the visitor's currency; their own amounts never change.
  if (example.currency !== currency) setExample({ currency, test: exampleTest(currency) });

  const isExample = !own;
  const test = own ?? example.test;
  const { answers } = test;
  const checked = isExample ? null : profile; // the example isn't judged on the visitor's checkup
  const complete = isComplete(answers);
  const result = complete ? limits(answers, checked) : null;
  const left = leftToAnswer(answers);

  const update = (next) => {
    if (own) {
      const dated = { ...next, month: now };
      setOwn(dated);
      setCanSave(saveTest(dated));
    } else setExample({ currency, test: next });
  };
  const change = (patch) => update({ ...test, ...patch });
  const setAnswer = (key, value) => change({ answers: { ...answers, [key]: value } });
  const toStage = () => {
    if (window.innerWidth < 1024) document.getElementById("risk-stage")?.scrollIntoView({ block: "start" });
  };

  const changeInvestment = (id, patch) => {
    const next = saveItem(id, patch);
    if (!next) return;
    setBudget(next);
    const worth = holdingsOf(next);
    if (own && worth) {
      const synced = syncHoldings(own, worth);
      setOwn(synced);
      setCanSave(saveTest(synced));
    }
    setRiding(false);
  };
  const useMine = () => {
    const next = withHoldings(own ?? fresh(), holdings);
    setOwn(next);
    setCanSave(saveTest(next));
    setRiding(false);
    toStage();
  };

  const startOwn = () => {
    const blank = blankTest(exampleAmount(RISK_TEST.amount, currency));
    const cushion = cushionFrom(profile);
    if (cushion !== null) blank.answers.cushion = cushion;
    setOwn(blank);
    setCanSave(saveTest(blank));
    setRiding(false);
    trackEvent("risk_test_started");
    document.getElementById("risk-answers")?.scrollIntoView({ block: "start" });
  };
  const startOver = () => {
    deleteTest();
    setOwn(fresh());
    setExample({ currency, test: exampleTest(currency) });
    setRiding(false);
  };
  const startRide = () => {
    setRiding(true);
    toStage();
  };
  const finishRide = (choices) => {
    setRiding(false);
    setAt(99);
    setAnswer("choices", choices);
    trackEvent("risk_crash_test_done");
  };

  const levers = result ? findLevers({ answers, result, profile: checked, onAnswer: setAnswer }) : [];

  return (
    <div className="relative overflow-x-clip bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="Risk Profile Analyzer: Risk Tolerance vs Capacity"
        description="See what a crash like 2008 could do to your own investments, play through a real one, and find how much risk your finances can take. Free, no signup."
        path="/investment-risk-analyzer"
        keywords="investment risk analyzer, risk profile, risk tolerance, asset allocation tool"
        jsonLd={[
          calculatorSchema({ name: "Investment Risk Analyzer", description: "Play through a real market crash and find how much of your money it makes sense to hold in shares.", path: "/investment-risk-analyzer" }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: "Investment Risk Analyzer", path: "/investment-risk-analyzer" },
          ]),
          faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12">
        <Link
          to="/tools"
          className={`inline-flex rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}
        >
          Tools · risk
        </Link>
        <h1 className={`font-display mt-4 text-[38px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px] ${ink}`}>
          Investment risk analyzer: <span className={green}>live through a crash first</span>
        </h1>
        <p className="mt-4 max-w-[62ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
          Anyone can say they&apos;d stay calm. Here you play through a real market crash with your own amount, answer five short questions, and see
          the most it makes sense to hold in shares.
        </p>

        <PlanBanner isExample={isExample} canSave={canSave} what="answers" noun="test" onStart={startOwn} onReset={startOver} />
        {investments.length > 0 && (
          <MyInvestments
            list={investments}
            linked={!isExample && test.linked}
            onItem={changeInvestment}
            onUse={useMine}
            onRide={() => {
              setRiding(true);
              document.getElementById("risk-stage")?.scrollIntoView({ block: "start" });
            }}
            symbol={symbol}
            fmt={fmt}
          />
        )}
        {checkup && <BudgetStrip {...CHECKUP_STRIPS[checkup]} />}

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div id="risk-stage" className="scroll-mt-20 lg:order-2 lg:sticky lg:top-[88px]">
            {riding ? (
              <CrashTest amount={test.amount} fmt={fmt} onDone={finishRide} onQuit={() => setRiding(false)} />
            ) : result ? (
              <RiskStage
                result={result}
                amount={test.amount}
                era={era}
                setEra={(id) => {
                  setEra(id);
                  setAt(99);
                }}
                at={at}
                setAt={setAt}
                fmt={fmt}
              />
            ) : (
              <section className={stage}>
                <p className="font-display text-[34px] font-extrabold leading-tight tracking-[-0.02em] text-[#34d399]">
                  {left > 0 ? `${left} ${left === 1 ? "question" : "questions"} to go` : "Now the crash test"}
                </p>
                <p className="mt-3 max-w-[46ch] text-[15px] leading-7 text-[#eef1ec]/75">
                  {left > 0
                    ? "Answer them in any order, then play the crash test. Your limit appears here."
                    : "Real years, your amount, and two decisions. It takes under a minute."}
                </p>
                {answers.choices.length === 0 && (
                  <button type="button" onClick={startRide} className={`mt-5 ${greenButton}`}>
                    Start the crash test
                  </button>
                )}
              </section>
            )}
          </div>

          <div id="risk-answers" className="scroll-mt-24 lg:order-1">
            <RiskAnswers
              test={test}
              max={exampleAmount(5000000, currency)}
              step={exampleAmount(10000, currency)}
              fmt={fmt}
              onAmount={(amount) => {
                change({ amount });
                setRiding(false);
              }}
              onAnswer={setAnswer}
              onRide={startRide}
              riding={riding}
              fromCheckup={!isExample && answers.cushion === cushionFrom(profile)}
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          {result && (
            <>
              <div className={levers.length ? "" : "lg:col-span-2"}>
                <RiskLimits answers={answers} result={result} />
              </div>
              <PlanLevers title="What would raise your limit" intro="Changes to your situation, not your courage. A higher limit isn't better, only more room." levers={levers} />
              <div className="min-w-0 lg:col-span-2">
                <RiskHoldings holdings={test.holdings} level={LEVELS[result.final]} onChange={(next) => change({ holdings: next, linked: false })} fmt={fmt} symbol={symbol} isExample={isExample} now={now} />
              </div>
            </>
          )}
          <div className="min-w-0 lg:col-span-2">
            <RiskMixes chosen={result?.final} />
          </div>
        </div>

        <div className="mx-auto max-w-[860px]">
          <Methodology />
          <RiskGuide />
          <VerdictFAQ items={FAQ_ITEMS} className="mt-14" />
        </div>
      </div>
    </div>
  );
}

function Methodology() {
  const shares = LEVELS.map((l) => `${l.mix.shares}%`);
  const worst = LEVEL_HISTORY.map((h) => `${Math.abs(h.worst).toFixed(0)}%`);
  return (
    <div className={`mt-14 p-6 ${card}`}>
      <h2 className={`font-display text-[17px] font-bold ${ink}`}>How this is worked out</h2>
      <p className={`mt-2 text-[13.5px] leading-6 ${muted}`}>
        Each limit is one of five levels: {shares.slice(0, -1).join(", ")} or {shares[4]} in shares.
      </p>
      <ul className={`mt-2 list-disc space-y-1 pl-5 text-[13.5px] leading-6 ${muted}`}>
        <li>Time: the five levels in order, from under 3 years to over 15.</li>
        <li>
          Money: under a month of cash allows {shares[0]}, 1 to 3 months {shares[1]}, 3 to 6 months {shares[3]}, and more than that {shares[4]}. It drops
          one level if your income varies, and one if others depend on it. A saved health checkup can lower it further.
        </li>
        <li>
          Nerve: selling everything allows {shares[0]}, selling half {shares[1]}, doing nothing {shares[3]} and buying more {shares[4]}, taking the lower
          of your two choices. It also can&apos;t pass the level whose worst real year ({worst.join(", ")}) was more than you said you could lose.
        </li>
      </ul>
      <p className={`mt-3 text-[13.5px] leading-6 ${muted}`}>
        The lowest of the three is the result. The levels are common rules of thumb set by us, not a law of investing. This is a planning tool, not
        personal financial advice, and past returns don&apos;t promise future ones.
      </p>
    </div>
  );
}

function RiskGuide() {
  const link = "font-semibold underline decoration-current/30 underline-offset-2";
  return (
    <div className="mt-14 space-y-10">
      <CalcSection title="Risk tolerance vs risk capacity">
        <p>
          Most risk quizzes ask only how you feel. Take two people who both say they&apos;d buy more if shares fell 20%. One has six months of cash and
          no loans. The other has no cash and an EMI that takes 45% of their pay. They sound equally brave, but only the first can wait out a
          crash. The second may have to sell at the bottom to pay the bills.
        </p>
        <p>
          Planners call the feeling risk tolerance and the finances risk capacity. Time matters as much as both: money you need in two years
          doesn&apos;t belong mostly in shares, whoever you are.
        </p>
      </CalcSection>

      <CalcSection title="What a crash teaches you">
        <p>
          In the worst of the {YEARS_COUNT} years here, a mix with {LEVELS[4].mix.shares}% in shares lost {Math.abs(LEVEL_HISTORY[4].worst).toFixed(0)}%, and one with{" "}
          {LEVELS[1].mix.shares}% lost {Math.abs(LEVEL_HISTORY[1].worst).toFixed(0)}%. The bolder mix also grew faster over time: {LEVEL_HISTORY[4].average.toFixed(1)}% a year on average
          against {LEVEL_HISTORY[1].average.toFixed(1)}%. That extra growth only reaches people who stay invested through the falls.
        </p>
        <p>
          So the right mix isn&apos;t the one with the best average. It&apos;s the boldest one you&apos;d still hold on its worst day.
        </p>
      </CalcSection>

      <CalcSection title="How to use your result">
        <p>
          Treat it as a ceiling, and compare it with what you own across funds, shares, PPF, EPF, deposits and gold. If Money is your lowest limit, a
          stronger base helps more than a different fund: build cash with the{" "}
          <Link to="/emergency-fund-calculator" className={link}>
            emergency fund calculator
          </Link>
          , clear costly loans with the{" "}
          <Link to="/debt-payoff-planner" className={link}>
            debt payoff planner
          </Link>{" "}
          and see the full picture in the{" "}
          <Link to="/financial-health-checkup" className={link}>
            financial health checkup
          </Link>
          .
        </p>
        <p>
          If people depend on your income, check your cover first with the{" "}
          <Link to="/verdict/insurance-need" className={link}>
            insurance need verdict
          </Link>
          . To see what steady investing can grow into, read{" "}
          <Link to="/blog/how-much-to-invest-to-become-a-millionaire" className={link}>
            how much to invest to become a millionaire
          </Link>
          .
        </p>
      </CalcSection>
    </div>
  );
}
