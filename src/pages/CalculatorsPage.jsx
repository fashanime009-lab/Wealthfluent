import { useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Search, ShieldCheck, Globe2, Sparkles, X } from "lucide-react";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema } from "@/components/seo/schema";
import { calculatorCategories, CATEGORY_DATA, TOTAL_CALCULATORS } from "@/data/calculators";
import { CATEGORY_COLORS } from "@/data/categoryColors";
import { MOST_POPULAR_TOOLS } from "@/data/mostPopularTools";
import useExampleCurrency from "@/hooks/useExampleCurrency";
import splitExample from "@/utils/splitExample";
import Animated3D from "@/components/ui/Animated3D";
import towers from "@/data/calcTowerPoints.json";

// Tax has no entry in CATEGORY_COLORS (it's the one category the home
// page never spotlights), so it gets its slate here.
const TAX_TONE = { light: "#475569", bright: "#94a3b8" };
const toneOf = (id) => CATEGORY_COLORS[id] ?? TAX_TONE;

// Tower chip labels. Retirement's and Wealth's towers stand close
// together, so Wealth's chip starts at its tower and reads to the right.
const SHORT = { loan: "Loans", investment: "Investing", retirement: "Retirement", wealth: "Wealth", tax: "Tax" };
const SHIFT = { wealth: "-translate-x-[4%]" };

const categories = calculatorCategories.map((cat) => ({
  ...cat,
  calculators: CATEGORY_DATA[cat.id].calculators,
}));

const matches = (calc, q) => !q || `${calc.title} ${calc.desc}`.toLowerCase().includes(q);

function CalcCard({ calc, catId }) {
  const currency = useExampleCurrency();
  const text = typeof calc.example === "function" ? calc.example(currency) : calc.example;
  const { given, answer, unit } = splitExample(text);
  const tone = toneOf(catId);

  return (
    <Link
      to={calc.route}
      className="calc-card group relative flex flex-col overflow-hidden rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-5 transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-[0_24px_48px_-24px_rgba(10,40,30,0.45)] dark:border-[#eef1ec]/10 dark:bg-[#111a16]"
      style={{ "--tone": tone.light, "--tone-bright": tone.bright }}
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[var(--tone)] opacity-80 dark:bg-[var(--tone-bright)]" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-0 blur-2xl transition duration-500 group-hover:opacity-25"
        style={{ background: tone.light }}
      />
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-[17px] font-bold leading-snug text-[#111814] dark:text-[#eef1ec]">{calc.title}</h3>
        <span className="grid h-8 w-8 flex-none place-items-center rounded-full border border-[#111814]/10 text-[#111814]/50 transition group-hover:rotate-45 group-hover:border-transparent group-hover:bg-[var(--tone)] group-hover:text-white dark:border-[#eef1ec]/12 dark:text-[#eef1ec]/50">
          <ArrowUpRight size={15} />
        </span>
      </div>
      {calc.note && (
        <span
          className={`mt-2 inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] ${
            calc.note === "Most used"
              ? "bg-[#e9a823]/15 text-[#8a5a00] dark:text-[#f2c14e]"
              : "bg-[#047857]/10 text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]"
          }`}
        >
          {calc.note === "Most used" && <Sparkles size={11} />} {calc.note}
        </span>
      )}
      <p className="mt-2 text-[13.5px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/55">{calc.desc}</p>

      <div className="mt-auto pt-4">
        <div className="rounded-xl bg-[#111814]/[0.035] px-3.5 py-3 dark:bg-[#eef1ec]/[0.04]">
          <p className="font-mono-tech text-[12px] leading-5 text-[#111814]/55 dark:text-[#eef1ec]/50">{given}</p>
          {answer && (
            <p className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono-tech text-[20px] font-semibold tabular-nums text-[var(--tone)] dark:text-[var(--tone-bright)]">
                {answer}
              </span>
              {unit && <span className="text-[12.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">{unit}</span>}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

// The hero's 3D: one tower per group, one block per calculator, so the
// heights are the real counts (finaiw-3d-animation/scripts/calc_scene.py
// reads them from src/data/calculators.js). The chips are HTML over the
// video, placed from the camera's own projection, and pick that group.
function Towers({ active, onPick }) {
  return (
    <div className="relative -my-6 -mr-6 hidden lg:block">
      <Animated3D
        name="calc-towers"
        label={`3D chart: one tower of blocks per calculator group, one block per calculator, ${TOTAL_CALCULATORS} in all.`}
        fade="radial-gradient(50% 62% at 50% 52%, #000 66%, transparent 100%)"
      />
      {categories.map((cat) => {
        const pt = towers.towers[cat.id];
        if (!pt) return null;
        const tone = toneOf(cat.id);
        const on = active === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onPick(on ? null : cat.id)}
            aria-pressed={on}
            className={`skyline-in absolute ${SHIFT[cat.id] ?? "-translate-x-1/2"} -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-full border px-2.5 py-1 text-[12px] font-semibold shadow-[0_8px_18px_-10px_rgba(0,0,0,0.45)] transition hover:-translate-y-[calc(100%+15px)] ${
              on
                ? "border-transparent text-white"
                : "border-[#111814]/10 bg-[#ffffff]/90 text-[#111814] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90 dark:text-[#eef1ec]"
            }`}
            style={{ left: `${pt.top[0] * 100}%`, top: `${pt.top[1] * 100}%`, ...(on ? { background: tone.light } : {}) }}
          >
            <span className="font-mono-tech">{cat.calculators.length}</span>{" "}
            <span className={on ? "" : "text-[#111814]/60 dark:text-[#eef1ec]/55"}>{SHORT[cat.id]}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function CalculatorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category");
  const [query, setQuery] = useState("");
  const listRef = useRef(null);
  const q = query.trim().toLowerCase();

  const setCategory = (id, scroll = false) => {
    setSearchParams(id ? { category: id } : {}, { replace: true });
    if (scroll) listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const shown = useMemo(
    () =>
      categories
        .filter((c) => !activeCategory || c.id === activeCategory)
        .map((c) => ({ ...c, calculators: c.calculators.filter((calc) => matches(calc, q)) }))
        .filter((c) => c.calculators.length > 0),
    [activeCategory, q],
  );
  const shownCount = shown.reduce((n, c) => n + c.calculators.length, 0);

  const chip = (on) =>
    `inline-flex h-10 flex-none items-center gap-2 rounded-full border px-4 text-[13.5px] font-semibold transition ${
      on
        ? "border-[#111814] bg-[#111814] text-[#eef1ec] dark:border-[#eef1ec] dark:bg-[#eef1ec] dark:text-[#111814]"
        : "border-[#111814]/12 bg-[#ffffff] text-[#111814]/75 hover:border-[#111814]/35 dark:border-[#eef1ec]/12 dark:bg-[#111a16] dark:text-[#eef1ec]/75 dark:hover:border-[#eef1ec]/35"
    }`;

  return (
    <>
      <Seo
        title={`${TOTAL_CALCULATORS} Free Financial Calculators: SIP, EMI, FD, FIRE`}
        description={`${TOTAL_CALCULATORS} free financial calculators for SIP, EMI, FD, PPF, retirement, FIRE, inflation and net worth. Real formulas, any currency, no signup needed.`}
        path="/calculators"
        keywords="financial calculators, investment calculator, loan calculator, retirement calculator, bond yield calculator, net worth calculator, inflation calculator"
        jsonLd={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Calculators", path: "/calculators" },
        ])}
      />

      <div className="relative overflow-hidden bg-[#eef1ec] dark:bg-[#0b1210]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 h-[620px] w-[820px] rounded-full bg-[radial-gradient(closest-side,rgba(233,168,35,0.16),transparent)] dark:bg-[radial-gradient(closest-side,rgba(52,211,153,0.10),transparent)]"
        />

        {/* Hero */}
        <section className="relative mx-auto grid max-w-[1240px] items-center gap-8 px-5 pb-10 pt-14 sm:px-8 lg:grid-cols-[1fr_540px] lg:px-10 lg:pt-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#047857]/10 px-3.5 py-1.5 text-[13px] font-semibold text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]">
              {TOTAL_CALCULATORS} calculators · any currency · no sign-up
            </span>
            <h1 className="font-display mt-5 text-[clamp(38px,5.4vw,64px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#111814] dark:text-[#eef1ec]">
              Every money question, <span className="text-[#047857] dark:text-[#34d399]">worked out.</span>
            </h1>
            <p className="mt-5 max-w-[52ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
              Investing, loans, retirement, tax and net worth. Each one shows the real math, works in your currency and opens
              straight to the tool.
            </p>

            <div className="mt-7 max-w-xl">
              <label htmlFor="calc-search" className="sr-only">
                Search calculators
              </label>
              <div className="flex h-14 items-center gap-3 rounded-2xl border border-[#111814]/12 bg-[#ffffff] px-4 shadow-[0_16px_36px_-24px_rgba(10,40,30,0.5)] transition focus-within:border-[#047857]/60 focus-within:shadow-[0_0_0_4px_rgba(4,120,87,0.12)] dark:border-[#eef1ec]/12 dark:bg-[#111a16] dark:focus-within:border-[#34d399]/60">
                <Search size={19} className="flex-none text-[#111814]/40 dark:text-[#eef1ec]/40" />
                <input
                  id="calc-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  placeholder="Try “loan”, “retire” or “tax”"
                  className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[#111814] outline-none placeholder:text-[#111814]/40 dark:text-[#eef1ec] dark:placeholder:text-[#eef1ec]/35 [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="grid h-8 w-8 place-items-center rounded-full text-[#111814]/50 hover:bg-[#111814]/5 dark:text-[#eef1ec]/50"
                  >
                    <X size={16} />
                  </button>
                )}
                <span className="hidden flex-none font-mono-tech text-[12px] text-[#111814]/40 sm:block dark:text-[#eef1ec]/35">
                  {shownCount} of {TOTAL_CALCULATORS}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[12.5px] font-semibold text-[#111814]/50 dark:text-[#eef1ec]/45">Popular:</span>
              {MOST_POPULAR_TOOLS.map((t) => (
                <Link
                  key={t.route}
                  to={t.route}
                  className="rounded-full border border-[#111814]/10 bg-[#ffffff]/70 px-3 py-1.5 text-[12.5px] font-semibold text-[#111814]/75 transition hover:-translate-y-0.5 hover:border-[#047857]/45 hover:text-[#047857] dark:border-[#eef1ec]/10 dark:bg-[#eef1ec]/[0.04] dark:text-[#eef1ec]/70 dark:hover:text-[#34d399]"
                >
                  {t.label}
                </Link>
              ))}
            </div>
          </div>

          <Towers active={activeCategory} onPick={(id) => setCategory(id, true)} />
        </section>

        {/* Category bar: sticks under the navbar while you browse */}
        <div ref={listRef} className="scroll-mt-20" />
        <div className="sticky top-[72px] z-[40] border-y border-[#111814]/8 bg-[#eef1ec]/90 backdrop-blur-xl dark:border-[#eef1ec]/8 dark:bg-[#0b1210]/90 lg:top-[86px] lg:border-0 lg:bg-transparent lg:backdrop-blur-0 lg:dark:bg-transparent">
          <div className="mx-auto max-w-[1240px] px-5 py-3 sm:px-8 lg:px-10">
            <div className="flex gap-2 overflow-x-auto lg:inline-flex lg:rounded-full lg:border lg:border-[#111814]/10 lg:bg-[#eef1ec]/85 lg:p-1.5 lg:shadow-[0_12px_30px_-20px_rgba(10,40,30,0.5)] lg:backdrop-blur-xl lg:dark:border-[#eef1ec]/10 lg:dark:bg-[#0b1210]/85 [&::-webkit-scrollbar]:hidden">
              <button type="button" onClick={() => setCategory(null)} className={chip(!activeCategory)}>
                All <span className="font-mono-tech text-[12px] opacity-60">{TOTAL_CALCULATORS}</span>
              </button>
              {categories.map((cat) => {
                const Icon = cat.icon;
                const on = activeCategory === cat.id;
                return (
                  <button key={cat.id} type="button" onClick={() => setCategory(cat.id)} className={chip(on)}>
                    <Icon size={15} style={{ color: on ? undefined : toneOf(cat.id).light }} aria-hidden="true" />
                    {cat.name}
                    <span className="font-mono-tech text-[12px] opacity-60">{cat.calculators.length}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* The catalogue */}
        <div className="relative mx-auto max-w-[1240px] px-5 pb-20 pt-6 sm:px-8 lg:px-10">
          {shown.length === 0 && (
            <div className="rounded-3xl border border-dashed border-[#111814]/20 px-6 py-14 text-center dark:border-[#eef1ec]/20">
              <p className="font-display text-[20px] font-bold text-[#111814] dark:text-[#eef1ec]">No calculator matches “{query}”.</p>
              <p className="mt-2 text-[14px] text-[#111814]/60 dark:text-[#eef1ec]/55">
                Try a shorter word, or{" "}
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory(null);
                  }}
                  className="font-semibold text-[#047857] underline underline-offset-4 dark:text-[#34d399]"
                >
                  show all {TOTAL_CALCULATORS}
                </button>
                .
              </p>
            </div>
          )}

          {shown.map((cat) => {
            const Icon = cat.icon;
            const tone = toneOf(cat.id);
            return (
              <section key={cat.id} id={cat.id} className="calc-section mt-10 scroll-mt-40 first:mt-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <span
                      className="grid h-12 w-12 place-items-center rounded-2xl text-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.5)]"
                      style={{ background: `linear-gradient(135deg, ${tone.light}cc, ${tone.light})` }}
                    >
                      <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-display text-[22px] font-bold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">
                        {cat.name}
                      </h2>
                      <p className="text-[13.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">{cat.description}</p>
                    </div>
                  </div>
                  <span className="font-mono-tech text-[13px] text-[#111814]/45 dark:text-[#eef1ec]/40">
                    {cat.calculators.length} {cat.calculators.length === 1 ? "calculator" : "calculators"}
                  </span>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {cat.calculators.map((calc, i) => (
                    <div key={calc.route} className="calc-rise h-full" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
                      <CalcCard calc={calc} catId={cat.id} />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}

          {/* Why trust these: a dark band */}
          <section className="relative mt-20 overflow-hidden rounded-3xl bg-[radial-gradient(700px_320px_at_85%_0%,#0f5c43_0%,#0c2a20_55%,#0b1d17_100%)] p-7 text-[#eef1ec] sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div>
                <h2 className="font-display text-[clamp(26px,3vw,36px)] font-bold leading-tight tracking-[-0.02em]">
                  Need a decision, <span className="text-[#34d399]">not just a number?</span>
                </h2>
                <p className="mt-3 max-w-[52ch] text-[14.5px] leading-7 text-[#eef1ec]/65">
                  Rent or buy, pay off debt or invest, lease or buy a car: a verdict runs both paths month by month and tells you
                  which one wins with your numbers.
                </p>
                <Link
                  to="/verdict"
                  className="nav-shine relative mt-6 inline-flex h-12 items-center gap-2 overflow-hidden rounded-xl bg-[#34d399] px-5 text-[14px] font-bold text-[#06291d] transition hover:-translate-y-0.5 hover:bg-[#6ee7b7]"
                >
                  Get a verdict <ArrowRight size={16} />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: TOTAL_CALCULATORS, label: "calculators", Icon: Sparkles },
                  { value: categories.length, label: "categories", Icon: Search },
                  { value: "Any", label: "currency", Icon: Globe2 },
                  { value: "0", label: "numbers leave your device", Icon: ShieldCheck },
                ].map(({ value, label, Icon }) => (
                  <div key={label} className="rounded-2xl border border-[#eef1ec]/10 bg-[#eef1ec]/[0.04] p-4">
                    <Icon size={16} className="text-[#34d399]" aria-hidden="true" />
                    <p className="mt-3 font-mono-tech text-[26px] font-semibold tabular-nums">{value}</p>
                    <p className="text-[12.5px] text-[#eef1ec]/55">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <p className="mt-8 max-w-2xl text-[12px] leading-5 text-[#111814]/55 dark:text-[#eef1ec]/45">
            These tools are for illustrative purposes and don't constitute financial advice. Consult a certified financial advisor
            for personalised guidance.
          </p>
        </div>
      </div>
    </>
  );
}
