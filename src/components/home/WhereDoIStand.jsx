import { useId } from "react";
import { Link } from "react-router-dom";
import { formatCurrency } from "@/utils/currency";
import useAnimatedNumber from "@/hooks/useAnimatedNumber";
import { SAVINGS_RATE_GOAL } from "@/services/calculators/whereDoIStand";

// The home page's main tool: four sliders in, one big answer out — where
// your net worth ranks among every adult in the world — plus your income
// rank, financial age and three quick checks for your age. Search Console
// showed these comparison tools are what people actually click FINAIW for,
// so they're combined here. The maths lives in
// services/calculators/whereDoIStand.js and reuses each tool's own service,
// so the answers match the deeper pages linked underneath.

function Slider({ label, display, value, min, max, onChange, valueText }) {
  const id = useId();
  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-semibold text-[#111814] dark:text-[#eef1ec]">
          {label}
        </label>
        <span className="rounded-lg bg-[#047857]/10 px-3 py-1.5 font-mono-tech text-[15px] font-semibold tabular-nums text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]">
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        aria-valuetext={valueText ?? display}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--fill": `${fill}%` }}
        className="pill-range mt-4 w-full"
      />
    </div>
  );
}

const oneDecimal = (v) => Math.round(v * 10) / 10;

export default function WhereDoIStand({ me, standing: r }) {
  const { currency, age, income, saving, netWorth, stops, idx, setAge, setAmount } = me;
  const money = (v) => formatCurrency(v, currency);
  const wealthPct = r.wealthRank.percentile ?? 0;
  const animatedPct = useAnimatedNumber(wealthPct);
  const shownPct = wealthPct >= 99 ? animatedPct.toFixed(1) : Math.round(animatedPct);

  const ahead = r.yearsAhead;
  const ageNote = ahead > 0 ? `${ahead} yrs ahead` : ahead < 0 ? `${-ahead} yrs behind` : "on track";

  const checkLabel = (c) => {
    if (c.key === "savingsRate") return `Saving ${Math.round(c.value)}% (goal ${SAVINGS_RATE_GOAL}%+)`;
    if (c.key === "cushion") {
      if (c.value >= 120) return "10+ yrs of spending saved";
      if (c.value >= 24) return `${oneDecimal(c.value / 12)} yrs of spending saved`;
      return `${oneDecimal(c.value)} months of spending saved (goal 3+)`;
    }
    const multiple = c.value >= 20 ? "20×+" : `${oneDecimal(c.value)}×`;
    return `Net worth ${multiple} income (goal ${oneDecimal(c.goal)}× at ${age})`;
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.08fr] lg:gap-6">
      <div className="rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-5 shadow-[0_20px_40px_-28px_rgba(40,40,20,0.25)] dark:border-[#eef1ec]/10 dark:bg-[#0f1714] sm:p-7">
        <p className="text-[13px] font-medium text-[#111814]/55 dark:text-[#eef1ec]/55">Move the sliders</p>
        <div className="mt-4 space-y-6 sm:mt-5 sm:space-y-7">
          <Slider
            label="Your age"
            display={`${age} yrs`}
            valueText={`${age} years`}
            value={age}
            min={18}
            max={80}
            onChange={setAge}
          />
          <Slider
            label="Monthly income"
            display={money(income)}
            value={idx.monthlyIncome}
            min={0}
            max={stops.monthlyIncome.length - 1}
            onChange={(i) => setAmount("monthlyIncome", i)}
          />
          <Slider
            label="You save each month"
            display={money(saving)}
            value={idx.monthlySavings}
            min={0}
            max={stops.monthlySavings.length - 1}
            onChange={(i) => setAmount("monthlySavings", i)}
          />
          <Slider
            label="Net worth (savings minus debts)"
            display={money(netWorth)}
            value={idx.netWorth}
            min={0}
            max={stops.netWorth.length - 1}
            onChange={(i) => setAmount("netWorth", i)}
          />
        </div>
      </div>

      <div className="rounded-2xl bg-[radial-gradient(420px_260px_at_92%_8%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-5 shadow-[0_30px_50px_-28px_rgba(0,0,0,0.55)] dark:ring-1 dark:ring-[#eef1ec]/10 sm:p-7">
        <p className="text-[13px] text-[#eef1ec]/60">You're richer than</p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3 leading-none">
          <span className="font-mono-tech text-[48px] font-medium tabular-nums text-[#34d399] sm:text-[68px]">
            {shownPct}%
          </span>
          <span className="text-[14px] text-[#eef1ec]/70 sm:text-[15px]">of adults in the world</span>
        </p>

        {/* Where that sits on the 100 columns: same idea as the 3D, flat */}
        <div className="relative mt-5 h-[11px] rounded-full bg-gradient-to-r from-[#cdeedd]/25 via-[#34d399]/60 to-[#e9a823]">
          <span
            aria-hidden="true"
            className="absolute top-1/2 h-[19px] w-[19px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#0e1512] bg-[#eef1ec] transition-[left] duration-500"
            style={{ left: `${Math.min(99.5, Math.max(0.5, wealthPct))}%` }}
          />
        </div>
        <div className="mt-1.5 flex justify-between font-mono-tech text-[10.5px] text-[#eef1ec]/45">
          <span>Poorest</span>
          <span>Median</span>
          <span>Top 1%</span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-[#ffffff]/[0.03] px-3.5 py-2.5">
            <p className="text-[12px] text-[#eef1ec]/60">Income</p>
            <p className="mt-0.5 text-[14px] text-[#eef1ec]">
              {r.incomeRank.percentile !== null ? (
                <>
                  Earns more than{" "}
                  <span className="font-mono-tech font-semibold tabular-nums">{Math.round(r.incomeRank.percentile)}%</span>
                </>
              ) : (
                "—"
              )}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#ffffff]/[0.03] px-3.5 py-2.5">
            <p className="text-[12px] text-[#eef1ec]/60">Financial age</p>
            <p className="mt-0.5 text-[14px] text-[#eef1ec]">
              <span className="font-mono-tech font-semibold tabular-nums">{r.wealthAge}</span>{" "}
              <span className="text-[#eef1ec]/60">({ageNote})</span>
            </p>
          </div>
        </div>

        {r.checks.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {r.checks.map((c) => (
              <li
                key={c.key}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] ${
                  c.pass ? "bg-[#34d399]/12 text-[#a7f3d0]" : "bg-amber-400/12 text-amber-200"
                }`}
              >
                <span aria-hidden="true">{c.pass ? "✓" : "!"}</span>
                <span className="sr-only">{c.pass ? "On track: " : "Needs work: "}</span>
                {checkLabel(c)}
              </li>
            ))}
          </ul>
        )}

        <p className="mt-5 text-[12.5px] leading-6 text-[#eef1ec]/55">
          Full breakdown:{" "}
          {[
            ["/net-worth-percentile", "net worth"],
            ["/income-percentile", "income"],
            ["/wealth-age-calculator", "financial age"],
            ["/how-am-i-doing-financially-for-my-age", "5-point check"],
          ].map(([to, label], i, all) => (
            <span key={to}>
              <Link
                to={to}
                className="font-semibold text-[#eef1ec]/85 underline decoration-[#eef1ec]/30 underline-offset-4 hover:decoration-[#eef1ec]/70"
              >
                {label}
              </Link>
              {i < all.length - 1 ? " · " : ""}
            </span>
          ))}
          . Estimates from UBS and IMF data, not financial advice.
        </p>
      </div>
    </div>
  );
}
