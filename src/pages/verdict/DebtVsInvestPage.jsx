import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo, { SITE_URL } from "@/components/seo/Seo";
import ShareResult from "@/components/share/ShareResult";
import { drawVerdictShareCard } from "@/components/share/drawVerdictShareCard";
import { breadcrumbSchema, faqSchema } from "@/components/seo/schema";
import Animated3D from "@/components/ui/Animated3D";
import SliderField from "@/components/calculators/SliderField";
import FlipCard from "@/components/verdict/FlipCard";
import VerdictPanel from "@/components/verdict/VerdictPanel";
import VerdictLines from "@/components/verdict/VerdictLines";
import VerdictContent from "@/components/verdict/VerdictContent";
import { DEBT_VS_INVEST } from "@/data/verdictContent";
import lanePoints from "@/data/debtInvestPoints.json";
import { calculateDebtVsInvest, debtVsInvestTippingPoints } from "@/verdict/logic/debtVsInvest";
import { VERDICT_DEFAULTS } from "@/verdict/defaults";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";
import { useSettings } from "@/context/SettingsContext";

const D = VERDICT_DEFAULTS.debtVsInvest;
const EXAMPLE = calculateDebtVsInvest(D);

const ink = "text-[#111814] dark:text-[#eef1ec]";
const muted = "text-[#111814]/60 dark:text-[#eef1ec]/60";
const green = "text-[#047857] dark:text-[#34d399]";
const card = "rounded-2xl border border-[#111814]/10 bg-[#ffffff] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]";

// The hero's 3D: the opening example month by month, one lane per path. Red
// blocks are debt still owed, coins are money invested, 50,000 rupees each
// (finaiw-3d-animation/scripts/debtinvest_scene.py). Labels are HTML over
// the video, placed from the camera's projection.
function HeroLanes({ money }) {
  const { debtA, coinsA, debtB, coinsB, unit, coinCountA, coinCountB } = lanePoints;
  const chip =
    "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";
  const label = (point, text, value, strong) => (
    <div className={chip} style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }}>
      <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>{text}</p>
      <p className={`font-mono-tech text-[13px] font-semibold leading-5 tabular-nums ${strong ? green : ink}`}>{value}</p>
    </div>
  );
  return (
    <div className="hidden lg:block">
      <div className="relative -my-4">
        <Animated3D
          name="debt-invest-lanes"
          label={`3D lanes for the example. Paying the debt first clears it in month ${EXAMPLE.payoffMonth} and ends with ${coinCountA} coins. Investing first clears it in month ${EXAMPLE.payoffMonthB} and ends with ${coinCountB} coins.`}
          fade="radial-gradient(54% 60% at 50% 50%, #000 72%, transparent 100%)"
        />
        {label(debtA, "Debt gone", `Month ${EXAMPLE.payoffMonth}`)}
        {label(coinsA, "Debt first", money(EXAMPLE.netWorthA), EXAMPLE.winner === "debt")}
        {label(debtB, "Debt gone", `Month ${EXAMPLE.payoffMonthB}`)}
        {label(coinsB, "Invest first", money(EXAMPLE.netWorthB), EXAMPLE.winner === "invest")}
      </div>
      <p className={`relative -mt-6 text-center text-[12.5px] leading-5 ${muted}`}>
        The example below, over {D.years} years. Each block or coin is {money(unit)}.
      </p>
    </div>
  );
}

export default function DebtVsInvestPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const inr = (rupees) => exampleAmount(rupees, currency);
  const fmt = (v) => formatCurrency(v, currency);
  const content = useMemo(() => DEBT_VS_INVEST(currency), [currency]);

  const [debtBalance, setDebtBalance] = useState(() => inr(D.debtBalance));
  const [debtRate, setDebtRate] = useState(D.debtRate);
  const [minPayment, setMinPayment] = useState(() => inr(D.minPayment));
  const [extra, setExtra] = useState(() => inr(D.extra));
  const [investReturnPct, setInvestReturnPct] = useState(D.investReturnPct);
  const [years, setYears] = useState(D.years);

  const [result, tips] = useMemo(() => {
    const inputs = { debtBalance, debtRate, minPayment, extra, investReturnPct, years };
    return [calculateDebtVsInvest(inputs), debtVsInvestTippingPoints(inputs)];
  }, [debtBalance, debtRate, minPayment, extra, investReturnPct, years]);

  const debtWins = result.winner === "debt";
  const tie = Math.abs(result.gap) < 1;
  const lead = tie ? "It's a tie. The gap is" : debtWins ? "Paying off debt wins by" : "Investing wins by";
  const figure = fmt(Math.abs(result.gap));
  const headline = tie ? "Paying off debt and investing tie" : `${lead} ${figure}`;

  const reasoning = tie
    ? "Your debt costs exactly what you expect to earn. Clearing it is the safer choice, because that saving is guaranteed."
    : result.tone === "caution"
    ? "The two paths land close enough that either is reasonable. Clearing debt is guaranteed and market growth isn't, so it comes down to how much risk you want."
    : debtWins
    ? `Your debt rate (${debtRate}%) beats your expected investment return (${investReturnPct}%). Paying it off first is a guaranteed return no investment can promise.`
    : `Your expected investment return (${investReturnPct}%) beats your debt rate (${debtRate}%) by enough that investing the extra outgrows what you'd save in interest.`;

  const firstInterest = (debtBalance * debtRate) / 1200;
  const minimumTooLow = minPayment <= firstInterest;

  const side = (label, value, color, owed, payoffMonth, interest) => ({
    label,
    value,
    color,
    rest: { label: `Invested ${fmt(value + owed)}, less debt of`, value: owed },
    note: `${payoffMonth ? `Debt gone in month ${payoffMonth}` : "Debt not cleared yet"}, ${fmt(interest)} paid in interest`,
  });

  const one = (v) => `${v.toFixed(1)}%`;
  const flips = [
    { label: "Debt interest rate", now: `${debtRate}%`, at: tips.debtRate, show: one },
    { label: "Investment return a year", now: `${investReturnPct}%`, at: tips.investReturnPct, show: one },
  ];

  return (
    <div className="relative overflow-hidden bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="Should I Pay Off Debt or Invest? Calculator | FINAIW"
        description="Should I pay off debt or invest? Enter your debt rate and expected return to see which path leaves you with more net worth, simulated monthly. Free."
        path="/verdict/debt-vs-invest"
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Verdict", path: "/verdict" },
            { name: "Pay Off Debt vs Invest Calculator", path: "/verdict/debt-vs-invest" },
          ]),
          faqSchema(content.faqs.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:px-12 lg:py-10">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_480px]">
          <div>
            <Link
              to="/verdict"
              className={`inline-flex rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}
            >
              Verdict · debt
            </Link>
            <h1 className={`font-display mt-4 text-[40px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[52px] ${ink}`}>
              Pay off debt <span className={green}>or invest?</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
              You have some extra money each month. Should it clear your debt or go into the market? Enter your numbers
              and we&apos;ll run both, month by month.
            </p>
          </div>
          <HeroLanes money={(rupees) => fmt(inr(rupees))} />
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:mt-6 lg:grid-cols-[1fr_1.05fr]">
          <div className={`space-y-7 p-6 shadow-[0_20px_40px_-28px_rgba(40,40,20,0.25)] sm:p-7 ${card}`}>
            <SliderField label="What you owe" value={debtBalance} onChange={setDebtBalance} min={inr(10000)} max={inr(5000000)} step={inr(10000)} format={fmt} />
            <SliderField label="Debt interest rate" value={debtRate} onChange={setDebtRate} min={2} max={48} step={0.5} suffix="%" />
            <SliderField
              label="Minimum payment"
              value={minPayment}
              onChange={setMinPayment}
              min={inr(1000)}
              max={inr(100000)}
              step={inr(500)}
              format={fmt}
              hint={minimumTooLow ? `This doesn't cover the first month's interest of ${fmt(firstInterest)}, so on its own the debt would keep growing.` : "A month"}
            />
            <SliderField label="Extra you can spare" value={extra} onChange={setExtra} min={inr(500)} max={inr(100000)} step={inr(500)} format={fmt} hint="A month" />
            <SliderField label="Investment return" value={investReturnPct} onChange={setInvestReturnPct} min={4} max={20} step={0.5} suffix="%" hint="A year. A guess, not a promise." />
            <SliderField label="Compare after" value={years} onChange={(v) => setYears(Math.round(v))} min={1} max={20} suffix=" yrs" />
          </div>

          <div className="space-y-5">
            <VerdictPanel
              tone={result.tone}
              lead={lead}
              figure={figure}
              headline={headline}
              reasoning={reasoning}
              fmt={fmt}
              sides={[
                side("Debt first, then invest", result.netWorthA, "green", result.remainingDebtA, result.payoffMonth, result.interestA),
                side("Minimum on debt, invest the rest", result.netWorthB, "gold", result.remainingDebtB, result.payoffMonthB, result.interestB),
              ]}
            />
            {!tie && (
              <FlipCard
                other={debtWins ? "investing" : "paying off debt"}
                flips={flips}
                note="Paying in more each month changes the size of the lead, not who wins. Only the two rates decide that."
              />
            )}
          </div>
        </div>

        <div className={`mt-6 p-6 sm:p-7 ${card}`}>
          <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What you&apos;d be worth each year</h2>
          <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>Your investments minus the debt you still owe.</p>
          <div className="mt-4">
            <VerdictLines
              data={result.series}
              lines={[
                { key: "debtFirst", label: "Debt first", color: "green" },
                { key: "investFirst", label: "Invest first", color: "gold" },
              ]}
              fmt={fmt}
              ariaLabel="Net worth by year"
            />
          </div>
        </div>

        <div className="mt-6">
          <ShareResult
            title="Share this verdict"
            privacyNote="The link goes to this tool and the card shows the verdict headline, never the numbers you entered."
            shareUrl={`${SITE_URL}/verdict/debt-vs-invest`}
            shareText={`Pay Off Debt vs Invest verdict: ${headline}. Run your own numbers:`}
            drawCard={(ctx, size) => drawVerdictShareCard(ctx, size, { label: "Pay Off Debt vs Invest", headline })}
            fileName="finaiw-debt-vs-invest.png"
            analyticsContext="verdict_debt_vs_invest"
          />
        </div>

        <VerdictContent content={content} className="mx-auto mt-16 max-w-[860px] space-y-12" />
      </div>
    </div>
  );
}
