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
import { TERM_VS_ENDOWMENT } from "@/data/verdictContent";
import coverPoints from "@/data/termEndowmentPoints.json";
import { calculateTermVsEndowment, termVsEndowmentTippingPoints } from "@/verdict/logic/termVsEndowment";
import { VERDICT_DEFAULTS } from "@/verdict/defaults";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";
import { useSettings } from "@/context/SettingsContext";

const D = VERDICT_DEFAULTS.termVsEndowment;
const EXAMPLE = calculateTermVsEndowment(D);

const ink = "text-[#111814] dark:text-[#eef1ec]";
const muted = "text-[#111814]/60 dark:text-[#eef1ec]/60";
const green = "text-[#047857] dark:text-[#34d399]";
const card = "rounded-2xl border border-[#111814]/10 bg-[#ffffff] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]";

// The hero's 3D: the opening example year by year. On the left the term plan
// (umbrella) and the investments (coins) stand apart; on the right one locked
// policy holds both. Coins are 1,00,000 rupees each. The umbrellas are the
// same size because the tool doesn't compare cover
// (finaiw-3d-animation/scripts/termendow_scene.py). Labels are HTML over the
// video, placed from the camera's projection.
function HeroCover({ money }) {
  const { cover, coins, policy, unit, coinCountA, coinCountB } = coverPoints;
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
          name="term-endowment-cover"
          label={`3D view of the example. A term plan with separate investments ends with ${coinCountA} coins. One endowment policy, locked in a case with its cover, ends with ${coinCountB} coins.`}
          fade="radial-gradient(54% 60% at 50% 50%, #000 72%, transparent 100%)"
        />
        {label(cover, "Term plan", `${money(D.termPremium)}/yr`)}
        {label(coins, "Invested apart", money(EXAMPLE.maturityTermInvest), EXAMPLE.winner === "termInvest")}
        {label(policy, "One locked policy", money(EXAMPLE.maturityEndowment), EXAMPLE.winner === "endowment")}
      </div>
      <p className={`relative -mt-6 text-center text-[12.5px] leading-5 ${muted}`}>
        The example below, over {D.years} years. Each coin is {money(unit)}.
      </p>
    </div>
  );
}

export default function TermVsEndowmentPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const inr = (rupees) => exampleAmount(rupees, currency);
  const fmt = (v) => formatCurrency(v, currency);
  const content = useMemo(() => TERM_VS_ENDOWMENT(currency), [currency]);

  const [annualPremiumBudget, setAnnualPremiumBudget] = useState(() => inr(D.annualPremiumBudget));
  const [termPremiumInput, setTermPremium] = useState(() => inr(D.termPremium));
  const [years, setYears] = useState(D.years);
  const [investReturnPct, setInvestReturnPct] = useState(D.investReturnPct);
  const [endowmentReturnPct, setEndowmentReturnPct] = useState(D.endowmentReturnPct);

  // The term plan is paid for out of the budget, so it can't cost more.
  const termPremium = Math.min(termPremiumInput, annualPremiumBudget);

  const [result, tips] = useMemo(() => {
    const inputs = { annualPremiumBudget, termPremium, years, investReturnPct, endowmentReturnPct };
    return [calculateTermVsEndowment(inputs), termVsEndowmentTippingPoints(inputs)];
  }, [annualPremiumBudget, termPremium, years, investReturnPct, endowmentReturnPct]);

  const termWins = result.winner === "termInvest";
  const tie = Math.abs(result.gap) < 1;
  const invested = annualPremiumBudget - termPremium;
  const lead = tie ? "It's a tie. The gap is" : termWins ? "Term + investing wins by" : "The endowment/ULIP wins by";
  const figure = fmt(Math.abs(result.gap));
  const headline = tie ? "Term + investing and the endowment/ULIP tie" : `${lead} ${figure}`;

  const reasoning = invested === 0
    ? "The term plan takes your whole budget, so there is nothing left to invest."
    : result.tone === "caution"
    ? "The two pay out close to the same. What decides it is how much cover each gives your family, and whether these returns match a real policy illustration."
    : termWins
    ? `Your investments grow at ${investReturnPct}%, the policy at ${endowmentReturnPct}%. Over ${years} years that more than makes up for the ${fmt(termPremium)} a year spent on the term plan.`
    : `After the term premium only ${fmt(invested)} a year is left to invest, and at ${investReturnPct}% that doesn't catch up with a policy earning ${endowmentReturnPct}%. Check that return against a real illustration.`;

  const one = (v) => `${v.toFixed(1)}%`;
  const flips = [
    { label: "Market return a year", now: `${investReturnPct}%`, at: tips.investReturnPct, show: one },
    { label: "Policy return a year", now: `${endowmentReturnPct}%`, at: tips.endowmentReturnPct, show: one },
    { label: "Term premium a year", now: fmt(termPremium), at: tips.termPremium, show: fmt },
  ];

  return (
    <div className="relative overflow-hidden bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="Endowment Plan vs Term Insurance vs ULIP: Which Is Better?"
        description="Endowment plan vs term insurance vs ULIP: what an endowment really returns (often 4–6%), what the same premium grows to under each, and which suits you."
        path="/verdict/term-vs-endowment"
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Verdict", path: "/verdict" },
            { name: "Term Insurance vs Endowment/ULIP", path: "/verdict/term-vs-endowment" },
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
              Verdict · insurance
            </Link>
            <h1 className={`font-display mt-4 text-[40px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[52px] ${ink}`}>
              Term insurance <span className={green}>or endowment?</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
              A cheap term plan with the rest invested, or one endowment or ULIP that does both. Same money each year.
              See which one leaves you with more.
            </p>
          </div>
          <HeroCover money={(rupees) => fmt(inr(rupees))} />
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:mt-6 lg:grid-cols-[1fr_1.05fr]">
          <div className={`space-y-7 p-6 shadow-[0_20px_40px_-28px_rgba(40,40,20,0.25)] sm:p-7 ${card}`}>
            <SliderField label="Your yearly budget" value={annualPremiumBudget} onChange={setAnnualPremiumBudget} min={inr(10000)} max={inr(300000)} step={inr(1000)} format={fmt} hint="Both paths spend this much a year." />
            <SliderField
              label="Term plan premium"
              value={termPremium}
              onChange={setTermPremium}
              min={inr(2000)}
              max={Math.min(inr(100000), annualPremiumBudget)}
              step={inr(500)}
              format={fmt}
              hint={`A year. Leaves ${fmt(invested)} to invest.`}
            />
            <SliderField label="Compare after" value={years} onChange={(v) => setYears(Math.round(v))} min={5} max={35} suffix=" yrs" />
            <SliderField label="Market return" value={investReturnPct} onChange={setInvestReturnPct} min={4} max={20} step={0.5} suffix="%" hint="A year. A guess, not a promise." />
            <SliderField label="Endowment/ULIP return" value={endowmentReturnPct} onChange={setEndowmentReturnPct} min={2} max={12} step={0.1} suffix="%" hint="A year, after charges. Endowments often give 4–6%." />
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
                { label: "Term plan, invest the rest", value: result.maturityTermInvest, color: "green", note: `${fmt(invested)} invested each year, ${fmt(termPremium)} for cover` },
                { label: "Endowment or ULIP", value: result.maturityEndowment, color: "gold", note: `${fmt(annualPremiumBudget)} into the policy each year` },
              ]}
            />
            {!tie && (
              <FlipCard
                other={termWins ? "the endowment" : "term + investing"}
                flips={flips}
                note="This compares the money only. For the same premium, a term plan usually gives your family far more cover."
              />
            )}
          </div>
        </div>

        <div className={`mt-6 p-6 sm:p-7 ${card}`}>
          <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What each path is worth by year</h2>
          <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>If you kept going to that year. Leaving a policy early usually pays less than this.</p>
          <div className="mt-4">
            <VerdictLines
              data={result.series}
              lines={[
                { key: "termInvest", label: "Term + invest", color: "green" },
                { key: "endowment", label: "Endowment / ULIP", color: "gold" },
              ]}
              fmt={fmt}
              ariaLabel="Value by year"
            />
          </div>
        </div>

        <div className="mt-6">
          <ShareResult
            title="Share this verdict"
            privacyNote="The link goes to this tool and the card shows the verdict headline, never the numbers you entered."
            shareUrl={`${SITE_URL}/verdict/term-vs-endowment`}
            shareText={`Term vs Endowment verdict: ${headline}. Run your own numbers:`}
            drawCard={(ctx, size) => drawVerdictShareCard(ctx, size, { label: "Term vs Endowment/ULIP", headline })}
            fileName="finaiw-term-vs-endowment.png"
            analyticsContext="verdict_term_vs_endowment"
          />
        </div>

        <VerdictContent content={content} className="mx-auto mt-16 max-w-[860px] space-y-12" />
      </div>
    </div>
  );
}
