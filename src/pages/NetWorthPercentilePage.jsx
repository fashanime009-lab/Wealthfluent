import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo, { SITE_URL } from "@/components/seo/Seo";
import { calculatorSchema, faqSchema } from "@/components/seo/schema";
import { useSettings } from "../context/SettingsContext";
import { formatCurrency } from "../utils/currency";
import {
  calculateGlobalWealthPercentile,
  getReferenceThresholdsUSD,
  MEDIAN_DISPLAY_USD,
} from "../services/calculators/globalWealthPercentile";
import { wealthUsdPerUnit } from "../services/calculators/globalRankConversion";
import Animated3D from "@/components/ui/Animated3D";
import CalcResultPanel from "@/components/calculators/CalcResultPanel";
import CalcSection from "@/components/calculators/CalcSection";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";
import ShareResult from "@/components/share/ShareResult";
import { drawNetWorthShareCard } from "@/components/share/drawNetWorthShareCard";
import useShareLanding from "@/hooks/useShareLanding";
import stairs from "@/data/nwStairPoints.json";

const linkClass =
  "font-semibold text-[#047857] underline decoration-[#047857]/30 underline-offset-4 hover:decoration-[#047857] dark:text-[#34d399] dark:decoration-[#34d399]/30";

// The six steps of the 3D staircase, in climbing order. `pct` is the
// percentile you need to stand on that step; the order matches
// getReferenceThresholdsUSD() (top 50% … top 0.1%).
const STEPS = [
  { key: "top50", pct: 50 },
  { key: "top25", pct: 75 },
  { key: "top10", pct: 90 },
  { key: "top5", pct: 95 },
  { key: "top1", pct: 99 },
  { key: "top01", pct: 99.9 },
];

// Slider runs on a log scale (a linear one spends 95% of its length above
// what most people have); USD ends, converted to the visitor's currency.
const SLIDER_MIN_USD = 500;
const SLIDER_MAX_USD = 10000000;
const SLIDER_STEPS = 1000;
const PRESETS_USD = [5000, 15000, 50000, 150000, 1000000];

// Two significant figures, so slider values and presets read like amounts
// a person would type (₹47,00,000, not ₹46,87,213).
function nice(v) {
  if (v <= 0) return Math.round(v);
  const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1);
  return Math.round(v / p) * p;
}

function buildFaqItems(usdFmt) {
  // The quoted median comes from the model (MEDIAN_DISPLAY_USD), the same
  // value the result shows, so the two can't drift apart.
  const median = usdFmt(MEDIAN_DISPLAY_USD);
  return [
    { q: `Where do the ${median} median and ${usdFmt(1000000)} top-1% figures come from?`, a: `Both come from the UBS Global Wealth Report 2026, the most current major global wealth-distribution study. It states that just over 41% of the world's adults held under ${usdFmt(10000)} in net worth in 2025 — fitting a statistical curve to that (41% below ${usdFmt(10000)}) and the world's ~57.5 million-strong dollar-millionaire population (almost exactly 1% of all adults) implies a global median net worth of roughly ${median}, with about ${usdFmt(1000000)} still marking the entry point to the wealthiest 1%. Everything in between is estimated from that same curve — not a precise, per-person ranking, since no dataset like that exists.` },
    { q: "Why does so little net worth put me ahead of half the world?", a: `Global wealth is heavily concentrated — a large share of the world's adults have little to no savings or own no property, especially outside high-income countries, while a relatively small share holds a large share of total wealth. Someone with ${median} in net worth — a modest used car and some savings, say — is already at the world median, which surprises a lot of people in wealthier countries.` },
    { q: "My net worth is negative — what does that mean here?", a: "It means your debts exceed your assets, which this model can't place on the curve (it's mathematically undefined at zero and below). It's also extremely common early in life or career in wealthy countries — student loans, a new mortgage — and says more about life stage and country than lifetime financial trajectory." },
    { q: "Is this the same as income percentile?", a: "No — this measures net worth (what you own minus what you owe), not annual income. The two are related but genuinely different: a retiree with a paid-off home and modest income can rank far higher on wealth than a high-earning 25-year-old who hasn't had time to accumulate assets yet." },
    { q: "How is my currency converted for this?", a: "Using a fixed, approximate conversion between currencies (since the reference data is USD-denominated) — not a live exchange rate. It's accurate enough to place your number on the right part of the global curve, not precise enough to treat as today's actual rate." },
    { q: "Is this calculator based on the UBS Global Wealth Report?", a: `Yes. The UBS Global Wealth Report 2026 is the source for both reference points this calculator is calibrated against: that just over 41% of the world's adults held under ${usdFmt(10000)} in net worth in 2025, and that the world's roughly 57.5 million dollar-millionaires make up almost exactly 1% of all adults. Every percentile in between is a statistical estimate fitted to those two UBS figures, not a number UBS itself publishes.` },
    { q: "What net worth do I need to be in the global top 1%?", a: `Roughly ${usdFmt(1000000)} in net worth — assets minus debts — puts you at the entry point of the world's wealthiest 1% of adults, based on the UBS Global Wealth Report's count of roughly 57.5 million dollar-millionaires worldwide. That threshold is far lower than what's needed to rank in the top 1% within a wealthy country, because the comparison here is against every adult on Earth, most of whom live in lower-income countries.` },
    { q: "Can I see my net worth percentile by age?", a: "This calculator ranks you against every adult in the world, whatever their age. Wealth usually builds with age, so someone in their 20s will rank lower than someone in their 50s with the same habits, and that is normal. For typical figures at each age, see FINAIW's Net worth by age guide, which uses the US Federal Reserve's 2025 survey, along with UK and global data." },
    { q: "How does this compare to a global rich list?", a: `A rich list (like the various billionaire rankings) only names a few thousand people at the extreme top. This calculator instead estimates where an ordinary net worth — ${median}, ${usdFmt(100000)}, ${usdFmt(500000)} — falls among all ~5.5 billion adults worldwide, which is a far more useful comparison for most people than a billionaire list.` },
  ];
}

// Net worth in: a big amount you can type (negatives too), a log-scale
// slider, and a few one-tap examples.
function NetWorthInput({ value, onChange, scale, fmt, fmtShort }) {
  const [editing, setEditing] = useState(false);
  const lo = nice(scale(SLIDER_MIN_USD));
  const hi = nice(scale(SLIDER_MAX_USD));
  const pos = value <= lo ? 0 : value >= hi ? SLIDER_STEPS : Math.round((Math.log(value / lo) / Math.log(hi / lo)) * SLIDER_STEPS);
  const fromPos = (p) => nice(lo * (hi / lo) ** (p / SLIDER_STEPS));

  return (
    <div>
      <label htmlFor="nw-amount" className="text-[13px] font-semibold text-[#111814]/70 dark:text-[#eef1ec]/70">
        Your net worth <span className="font-normal text-[#111814]/50 dark:text-[#eef1ec]/45">(what you own minus what you owe)</span>
      </label>
      <input
        id="nw-amount"
        type={editing ? "number" : "text"}
        inputMode="decimal"
        value={editing ? value : fmt(value)}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        onChange={(e) => {
          if (!editing) return;
          const n = Number(e.target.value);
          if (e.target.value === "") onChange(0);
          else if (Number.isFinite(n)) onChange(Math.max(scale(-10000000), Math.min(n, scale(100000000000))));
        }}
        className="font-display mt-2 w-full rounded-xl border border-[#111814]/10 bg-[#f6f7f3] px-4 py-3 text-[30px] font-extrabold tabular-nums tracking-[-0.01em] text-[#111814] outline-none ring-[#047857]/40 transition focus:border-transparent focus:ring-2 dark:border-[#eef1ec]/10 dark:bg-[#0b1210] dark:text-[#eef1ec] dark:ring-[#34d399]/40 sm:text-[34px]"
      />
      <input
        type="range"
        aria-label="Net worth"
        aria-valuetext={fmt(value)}
        min={0}
        max={SLIDER_STEPS}
        value={pos}
        onChange={(e) => onChange(fromPos(Number(e.target.value)))}
        style={{ "--fill": `${(pos / SLIDER_STEPS) * 100}%` }}
        className="pill-range mt-5 w-full"
      />
      <div className="mt-2 flex justify-between font-mono-tech text-[11px] text-[#111814]/45 dark:text-[#eef1ec]/40">
        <span>{fmtShort(lo)}</span>
        <span>{fmtShort(hi)}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[12px] text-[#111814]/50 dark:text-[#eef1ec]/45">Try</span>
        {PRESETS_USD.map((usd) => {
          const v = nice(scale(usd));
          const on = v === value;
          return (
            <button
              key={usd}
              type="button"
              onClick={() => onChange(v)}
              aria-pressed={on}
              className={`rounded-full border px-2.5 py-1 font-mono-tech text-[12px] font-semibold tabular-nums transition ${
                on
                  ? "border-transparent bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#0b1210]"
                  : "border-[#111814]/12 text-[#111814]/70 hover:border-[#047857]/50 hover:text-[#047857] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]/70 dark:hover:border-[#34d399]/50 dark:hover:text-[#34d399]"
              }`}
            >
              {fmtShort(v)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// The hero's 3D: a staircase with one step per threshold, each step's
// height its net worth on a log scale (finaiw-3d-animation/scripts/
// nw_scene.py, same model as this page). Step labels and the "You" pin are
// HTML over the video, placed from the camera's own projection; the pin
// moves to the highest step you've reached as you change your number.
function Staircase({ thresholds, reached, topPercent, fmtShort }) {
  const at = reached > 0 ? stairs.steps[STEPS[reached - 1].key].top : stairs.ground;
  return (
    <div className="relative -my-8 -mr-6 hidden lg:block">
      <Animated3D
        name="nw-stairs"
        label="3D staircase of world wealth: one step each for the top 50%, 25%, 10%, 5%, 1% and 0.1% of adults, each step's height set by the net worth it takes, with a flag on the top step."
        fade="radial-gradient(52% 60% at 50% 52%, #000 70%, transparent 100%)"
      />
      {STEPS.map((s, i) => {
        const pt = stairs.steps[s.key].face;
        const here = reached === i + 1;
        const done = reached > i;
        return (
          <div
            key={s.key}
            aria-hidden="true"
            className={`nw-chip absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg px-1.5 py-1 text-center leading-tight shadow-[0_8px_18px_-10px_rgba(0,0,0,0.5)] transition-colors ${
              here
                ? "bg-[#111814] text-white dark:bg-[#eef1ec] dark:text-[#111814]"
                : done
                  ? "bg-[#ffffff]/95 text-[#047857] dark:bg-[#0f1714]/95 dark:text-[#34d399]"
                  : "bg-[#ffffff]/85 text-[#111814]/75 dark:bg-[#0f1714]/85 dark:text-[#eef1ec]/70"
            }`}
            style={{ left: `${pt[0] * 100}%`, top: `${pt[1] * 100}%`, animationDelay: `${1.0 + i * 0.27}s` }}
          >
            <span className="block text-[10.5px] font-bold">{thresholds[i].label}</span>
            <span className="block font-mono-tech text-[10.5px] font-semibold tabular-nums">{fmtShort(thresholds[i].amount)}</span>
          </div>
        );
      })}
      <div
        aria-hidden="true"
        className="nw-pin absolute z-10 -translate-x-1/2 -translate-y-full transition-[left,top] duration-700 ease-[cubic-bezier(0.34,1.4,0.5,1)]"
        style={{ left: `${at[0] * 100}%`, top: `${at[1] * 100}%` }}
      >
        <div className="flex flex-col items-center pb-1">
          <span className="whitespace-nowrap rounded-full bg-[#047857] px-3 py-1.5 text-[12.5px] font-bold text-white shadow-[0_10px_24px_-8px_rgba(4,120,87,0.7)] dark:bg-[#34d399] dark:text-[#0b1210]">
            You{topPercent != null ? ` · Top ${topPercent}%` : ""}
          </span>
          <span className="-mt-px h-0 w-0 border-x-[6px] border-t-[7px] border-x-transparent border-t-[#047857] dark:border-t-[#34d399]" />
          <span className="mt-0.5 h-2.5 w-2.5 rounded-full bg-[#047857] ring-4 ring-[#047857]/25 dark:bg-[#34d399] dark:ring-[#34d399]/25" />
        </div>
      </div>
    </div>
  );
}

// 100 dots, one per 1% of the world's adults. The ones you're wealthier
// than are filled; yours is gold.
function HundredPeople({ percentile }) {
  const filled = Math.floor(percentile);
  return (
    <div className="mt-5">
      <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[5px]" aria-hidden="true">
        {Array.from({ length: 100 }, (_, i) => (
          <span
            key={i}
            className={`aspect-square rounded-full ${
              i === Math.min(filled, 99) ? "bg-[#f2c14e] ring-2 ring-[#f2c14e]/40" : i < filled ? "bg-[#6fcf9f]" : "bg-[#eef1ec]/15"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-[12px] text-[#eef1ec]/60">
        Each dot is 1% of the world's adults. You're the gold one, wealthier than every green dot.
      </p>
    </div>
  );
}

export default function NetWorthPercentilePage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(v, currency);
  const fmtShort = (v) => formatCurrency(v, currency, true);

  // Scale everything to the active currency: the reference data is in USD.
  const rate = wealthUsdPerUnit(currency);
  const scale = (usd) => Math.round(usd / rate);
  const usdFmt = (usd) => fmt(scale(usd));
  const FAQ_ITEMS = buildFaqItems(usdFmt);

  // A visitor arriving via a shared link (?p=<top-percent>) sees a banner.
  const sharedTopPercent = useShareLanding("p", { context: "net_worth_percentile" });

  // Remembered with the currency it was entered in, so switching currency
  // resets to the same example rather than reading ₹45,000 as $45,000.
  const [entry, setEntry] = useState(() => ({ currency, value: nice(scale(45000)) }));
  const netWorth = entry.currency === currency ? entry.value : nice(scale(45000));
  const setNetWorth = (value) => setEntry({ currency, value });

  const result = useMemo(() => calculateGlobalWealthPercentile({ netWorth, currencyCode: currency }), [netWorth, currency]);
  const thresholds = useMemo(
    () => getReferenceThresholdsUSD().map((t) => ({ label: t.label, amount: nice(t.netWorthUSD / rate) })),
    [rate]
  );

  const p = result.percentile;
  const reached = p === null ? 0 : STEPS.filter((s) => p >= s.pct).length;
  const next = reached < STEPS.length ? thresholds[reached] : null;
  const prevAmount = reached > 0 ? thresholds[reached - 1].amount : 0;
  const toGo = next ? Math.max(0, next.amount - netWorth) : 0;
  const progress = next ? Math.max(0, Math.min(1, (netWorth - prevAmount) / (next.amount - prevAmount))) : 1;

  return (
    <>
      <Seo
        title="Net Worth Percentile Calculator: Your Global Wealth Rank"
        description="What wealth percentile am I in? Compare your net worth with every adult worldwide using UBS Global Wealth Report 2026 data. Free, any currency, no signup."
        path="/net-worth-percentile"
        keywords="net worth percentile calculator, global wealth percentile, how rich am I compared to the world, world net worth percentile, UBS global wealth report calculator, net worth needed to be top 1% in the world, global rich list, am I in the top 1% net worth"
        jsonLd={[
          calculatorSchema({
            name: "Global Net Worth Percentile Calculator",
            description: "See exactly how your net worth compares to the rest of the world's adults — free global wealth percentile calculator, any currency, no signup.",
            path: "/net-worth-percentile",
          }),
          faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative bg-[#eef1ec] dark:bg-[#0b1210]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(820px_460px_at_76%_22%,#e3efe5_0%,#eaf0e8_45%,transparent_100%)] dark:bg-[radial-gradient(820px_460px_at_76%_22%,#14271e_0%,#0f1915_50%,transparent_100%)]"
        />
        <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
          {/* Hero: question + input on the left, the staircase on the right */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_560px] lg:gap-4">
            <div>
              <span className="rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]">
                Net Worth Percentile Calculator
              </span>
              <h1 className="font-display mt-4 text-[38px] font-extrabold leading-[1.02] tracking-[-0.03em] text-[#111814] dark:text-[#eef1ec] sm:text-[52px]">
                Where does your net worth rank <span className="text-[#047857] dark:text-[#34d399]">in the world?</span>
              </h1>
              <p className="mt-4 max-w-[50ch] text-[15px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                Not against your neighbours: against every adult on Earth. One number in, your world rank out, using the
                UBS Global Wealth Report 2026.
              </p>

              <div className="mt-7 rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-6 shadow-[0_24px_48px_-30px_rgba(20,40,30,0.35)] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]">
                {sharedTopPercent !== null && (
                  <p className="mb-5 rounded-xl bg-[#047857]/[0.08] px-4 py-3 text-[13.5px] font-semibold text-[#047857] dark:bg-[#34d399]/[0.08] dark:text-[#34d399]">
                    Your friend is in the top {sharedTopPercent}% of the world. Where do you rank?
                  </p>
                )}
                <NetWorthInput value={netWorth} onChange={setNetWorth} scale={scale} fmt={fmt} fmtShort={fmtShort} />
                <p className="mt-5 border-t border-[#111814]/8 pt-4 text-[12px] leading-5 text-[#111814]/55 dark:border-[#eef1ec]/8 dark:text-[#eef1ec]/50">
                  Count savings, investments, property and vehicles at resale value, minus loans, card balances and
                  mortgages. Not sure? The{" "}
                  <Link to="/networth-calculator" className={linkClass}>
                    Net Worth Calculator
                  </Link>{" "}
                  adds it up for you.
                </p>
              </div>
            </div>

            <Staircase thresholds={thresholds} reached={reached} topPercent={result.topPercent} fmtShort={fmtShort} />
          </div>

          {/* Result */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-4 lg:grid-cols-[1.15fr_1fr]">
            <div>
            <CalcResultPanel
              size="lg"
              label="Your global rank"
              value={p === null ? "—" : `Top ${result.topPercent}%`}
            >
              {p !== null ? (
                <>
                  <p className="mt-2 text-[15px] text-[#eef1ec]/80">
                    Wealthier than <span className="font-semibold text-[#6fcf9f]">{p}%</span> of the world's adults, about{" "}
                    <span className="font-semibold text-[#f2c14e]">
                      {result.timesMedian >= 1 ? `${result.timesMedian.toFixed(1)}×` : `${Math.round(result.timesMedian * 100)}% of`}
                    </span>{" "}
                    the world median ({fmt(nice(scale(MEDIAN_DISPLAY_USD)))}).
                  </p>
                  <HundredPeople percentile={p} />
                </>
              ) : (
                <p className="mt-2 text-[14px] leading-6 text-[#eef1ec]/75">
                  Your debts are bigger than what you own, so there's no point on the world curve to place you. That's
                  very common early in a career (student loans, a new mortgage) and says more about life stage than where
                  you're heading. See the FAQ below.
                </p>
              )}
            </CalcResultPanel>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-6 dark:border-[#eef1ec]/10 dark:bg-[#0f1714]">
                {next ? (
                  <>
                    <p className="text-[12.5px] font-semibold uppercase tracking-wide text-[#111814]/50 dark:text-[#eef1ec]/45">Your next step</p>
                    <p className="font-display mt-1.5 text-[24px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">
                      {next.label} of the world
                    </p>
                    <p className="mt-1 text-[14px] text-[#111814]/65 dark:text-[#eef1ec]/65">
                      Starts at <span className="font-mono-tech font-semibold text-[#111814] dark:text-[#eef1ec]">{fmt(next.amount)}</span>
                      {toGo > 0 && (
                        <>
                          , which is <span className="font-mono-tech font-semibold text-[#047857] dark:text-[#34d399]">{fmt(toGo)}</span> more
                          than you have now
                        </>
                      )}
                      .
                    </p>
                    <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10">
                      <div className="h-full rounded-full bg-[#047857] transition-[width] duration-500 dark:bg-[#34d399]" style={{ width: `${progress * 100}%` }} />
                    </div>
                    <div className="mt-1.5 flex justify-between font-mono-tech text-[11px] text-[#111814]/45 dark:text-[#eef1ec]/40">
                      <span>{reached > 0 ? `${thresholds[reached - 1].label} · ${fmtShort(prevAmount)}` : fmtShort(0)}</span>
                      <span>{fmtShort(next.amount)}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-[12.5px] font-semibold uppercase tracking-wide text-[#111814]/50 dark:text-[#eef1ec]/45">Top step</p>
                    <p className="font-display mt-1.5 text-[24px] font-extrabold tracking-[-0.01em] text-[#c9a227]">
                      You're in the top 0.1% of the world
                    </p>
                    <p className="mt-1 text-[14px] text-[#111814]/65 dark:text-[#eef1ec]/65">
                      Wealthier than 999 of every 1,000 adults on Earth.
                    </p>
                  </>
                )}
              </div>

              {p !== null && (
                <ShareResult
                  shareUrl={`${SITE_URL}/net-worth-percentile/share?p=${result.topPercent}`}
                  shareText={`I'm in the top ${result.topPercent}% of the world by net worth — wealthier than ${p}% of adults. Where do you rank?`}
                  drawCard={(ctx, size) => drawNetWorthShareCard(ctx, size, result)}
                  fileName="finaiw-net-worth-percentile.png"
                  analyticsContext="net_worth_percentile"
                />
              )}
            </div>
          </div>

          {/* The ladder: what each step takes, and how far you are from it */}
          <section className="mt-14">
            <h2 className="font-display text-[28px] font-extrabold tracking-[-0.02em] text-[#111814] dark:text-[#eef1ec]">
              What it takes to climb, worldwide
            </h2>
            <p className="mt-2 max-w-[62ch] text-[14.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
              The net worth you need to join each group of the world's adults. Each step is roughly 2 to 4 times the one
              before it, which is why the climb gets steeper near the top.
            </p>
            <ol className="mt-6 divide-y divide-[#111814]/8 overflow-hidden rounded-2xl border border-[#111814]/10 bg-[#ffffff] dark:divide-[#eef1ec]/8 dark:border-[#eef1ec]/10 dark:bg-[#0f1714]">
              {thresholds.map((t, i) => {
                const done = reached > i;
                const isNext = reached === i;
                const gold = i >= 4;
                const w = (Math.log10(t.amount * rate) - 3.86) / (Math.log10(thresholds[5].amount * rate) - 3.86);
                return (
                  <li key={t.label} className={`grid grid-cols-[84px_1fr_auto] items-center gap-4 px-5 py-4 sm:grid-cols-[100px_1fr_120px_150px] ${isNext ? "bg-[#047857]/[0.05] dark:bg-[#34d399]/[0.05]" : ""}`}>
                    <span className="font-display text-[16px] font-extrabold text-[#111814] dark:text-[#eef1ec]">{t.label}</span>
                    <span className="hidden h-3 overflow-hidden rounded-full bg-[#111814]/6 sm:block dark:bg-[#eef1ec]/8">
                      <span
                        className={`block h-full rounded-full ${gold ? "bg-[#d6a52a]" : "bg-[#10b981]"} ${done || isNext ? "" : "opacity-40"}`}
                        style={{ width: `${Math.max(6, w * 100)}%` }}
                      />
                    </span>
                    <span className="text-right font-mono-tech text-[15px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">{fmt(t.amount)}</span>
                    <span className="col-span-3 text-right text-[12.5px] font-semibold sm:col-span-1">
                      {done ? (
                        <span className="text-[#047857] dark:text-[#34d399]">✓ You're past this</span>
                      ) : (
                        <span className={isNext ? "text-[#111814] dark:text-[#eef1ec]" : "text-[#111814]/50 dark:text-[#eef1ec]/45"}>
                          {fmt(Math.max(0, t.amount - netWorth))} to go
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Four facts behind the curve */}
          <section className="mt-14 overflow-hidden rounded-3xl bg-[#0f1f19] px-6 py-9 text-[#eef1ec] sm:px-10">
            <h2 className="font-display text-[24px] font-extrabold tracking-[-0.01em]">The world's wealth in four numbers</h2>
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { big: "41%", text: `of the world's adults have under ${usdFmt(10000)}` },
                { big: fmtShort(nice(scale(MEDIAN_DISPLAY_USD))), text: "is the world's median net worth (estimate)" },
                { big: fmtShort(nice(scale(1000000))), text: "is roughly where the top 1% begins" },
                { big: "57.5M", text: "dollar millionaires, about 1% of all adults" },
              ].map((f) => (
                <div key={f.text} className="rounded-2xl border border-[#eef1ec]/10 bg-[#ffffff]/[0.03] p-5">
                  <p className="font-display text-[30px] font-extrabold tracking-[-0.02em] text-[#f2c14e]">{f.big}</p>
                  <p className="mt-1 text-[13px] leading-5 text-[#eef1ec]/70">{f.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[11.5px] text-[#eef1ec]/45">Source: UBS Global Wealth Report 2026 (2025 data). Median is FINAIW's estimate from the same curve.</p>
          </section>

          <p className="mt-6 text-[12px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/50">
            <span className="font-medium">Disclaimer:</span> This is a statistical estimate calibrated to widely cited
            global wealth research, not a precise per-person ranking or live dataset. Currencies are converted at fixed,
            approximate rates. See how it's calculated below.
          </p>

          {/* SEO Content */}
          <div className="mt-14">
            <CalcSection title="How Rich Am I Compared to the World? The Method Behind This World Net Worth Percentile">
              <p>
                No dataset ranks every adult on Earth by net worth — nothing like that exists. This tool instead
                uses a statistical curve (a log-normal distribution, the standard model for this kind of
                right-skewed data) calibrated against two figures from the{" "}
                <strong className="text-[#111814] dark:text-[#eef1ec]">UBS Global Wealth Report 2026</strong>: just
                over 41% of the world's adults held under {usdFmt(10000)} in net worth in 2025, and the world's roughly 57.5
                million dollar-millionaires are almost exactly 1% of all adults, keeping {usdFmt(1000000)} as the entry
                point to the world's wealthiest 1%. Fitting a curve to those two points implies a worldwide median
                adult net worth of roughly {usdFmt(MEDIAN_DISPLAY_USD)} — itself an estimate, not a UBS-quoted figure.
              </p>
              <p>
                Global wealth is heavily concentrated — a large share of adults worldwide have little to no net
                savings or property, especially outside high-income countries, while a comparatively small share
                holds a large share of total wealth. That's why the curve is steep near the bottom and stretches a
                long way at the top: modest savings by rich-country standards can already be above the world
                median, while true top-percentile wealth requires several orders of magnitude more.
              </p>
              <p>
                Want the full picture of the top? Read{" "}
                <Link to="/am-i-in-the-top-1-percent-globally" className={linkClass}>
                  Am I in the Top 1% Globally?
                </Link>{" "}
                For figures by age, see{" "}
                <Link to="/blog/net-worth-by-age" className={linkClass}>
                  Net worth by age
                </Link>
                . Curious how your salary compares instead? Try the{" "}
                <Link to="/income-percentile" className={linkClass}>
                  Income Percentile Calculator
                </Link>
                .
              </p>
            </CalcSection>

            <CalcSection title="Why This Isn't What You'd Expect">
              <CalcBenefitGrid
                items={[
                  { title: "Net worth ≠ income", text: "This measures what you own minus what you owe — not your salary. A retiree with a paid-off home and modest income can rank far higher than a high earner who hasn't had time to accumulate assets yet." },
                  { title: "Global, not local", text: "Comparing to your country's average feels normal; comparing to the world is jarring, because global wealth is dramatically more unequal than most people intuit from their own country's distribution alone." },
                  { title: "Life stage matters enormously", text: "A 24-year-old with student debt and a 55-year-old nearing retirement occupy very different points on this curve for reasons that have little to do with financial skill — age and career stage explain a lot of the gap." },
                  { title: "It's a snapshot, not a verdict", text: "Where you rank today says nothing about your trajectory. The number that matters for your own planning is the trend over years, not a single global comparison." },
                ]}
              />
            </CalcSection>

            <RelatedLinks />

            <VerdictFAQ items={FAQ_ITEMS} className="border-t border-[#111814]/10 pt-10 dark:border-[#eef1ec]/10" />
          </div>
        </div>
      </div>
    </>
  );
}
