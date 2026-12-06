import { useId, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSettings } from "@/context/SettingsContext";
import { defaultFor } from "@/data/calculatorDefaults";
import { boundsFor } from "@/data/calculatorFieldBounds";
import { formatCurrency } from "@/utils/currency";
import { useDefaultableValue } from "@/hooks/useDefaultableField";
import useAnimatedNumber from "@/hooks/useAnimatedNumber";
import { trackEvent } from "@/lib/analytics";
import { calculateWhereDoIStand, SAVINGS_RATE_GOAL } from "@/services/calculators/whereDoIStand";

// The home page's main tool: four sliders in, one big answer out — where
// your net worth ranks among every adult in the world — plus your income
// rank, financial age and three quick checks for your age. Search Console
// showed these comparison tools are what people actually click FINAIW for,
// so they're combined here. The maths lives in
// services/calculators/whereDoIStand.js and reuses each tool's own service,
// so the answers match the deeper pages linked underneath.

// Money sliders move through "nice" amounts (…, 40k, 50k, 60k, 75k, 1L, …)
// instead of a straight line, so small and large amounts are both easy to
// reach on one slider: a ₹3 lakh balance on a straight ₹0–₹2 crore slider
// would sit at the far left edge.
const MANTISSAS = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5];

function niceStops(lo, hi, withZero = false) {
  const stops = withZero ? [0] : [];
  for (let p = Math.floor(Math.log10(lo)); p <= Math.ceil(Math.log10(hi)); p++) {
    for (const m of MANTISSAS) {
      const v = Math.round(m * 10 ** p);
      if (v >= lo && v <= hi) stops.push(v);
    }
  }
  return stops;
}

function nearestIndex(stops, value) {
  let best = 0;
  stops.forEach((s, i) => {
    if (Math.abs(s - value) < Math.abs(stops[best] - value)) best = i;
  });
  return best;
}

// Ranges come from the same per-currency bounds the Wealth Age Calculator
// uses (calculatorFieldBounds.js), so they're in each currency's own scale.
function stopsFor(currency) {
  const income = boundsFor("wealthAge", "monthlyIncome", currency).max;
  const saving = boundsFor("wealthAge", "monthlySavings", currency).max;
  const pool = boundsFor("wealthAge", "investments", currency).max;
  return {
    monthlyIncome: niceStops(income / 200, income),
    monthlySavings: niceStops(saving / 1000, saving, true),
    netWorth: niceStops(pool / 1000, pool * 5),
  };
}

function Slider({ label, display, value, min, max, onChange, valueText }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13px] text-[#eef1ec]/70">
          {label}
        </label>
        <span className="font-mono-tech text-[15px] tabular-nums text-[#eef1ec]">{display}</span>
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
        className="instrument-range-panel mt-3 w-full"
      />
    </div>
  );
}

const oneDecimal = (v) => Math.round(v * 10) / 10;

export default function WhereDoIStand() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const money = (v) => formatCurrency(v, currency);
  const stops = useMemo(() => stopsFor(currency), [currency]);

  const [age, setAgeRaw] = useState(() => defaultFor("wealthAge", "age", currency));
  // Money values follow the currency setting until the visitor moves a
  // slider (same behaviour as every calculator's defaults).
  const [amounts, setAmountsRaw] = useDefaultableValue((curr) => ({
    monthlyIncome: defaultFor("wealthAge", "monthlyIncome", curr),
    monthlySavings: defaultFor("wealthAge", "monthlySavings", curr),
    netWorth: defaultFor("wealthAge", "investments", curr) - defaultFor("wealthAge", "debt", curr),
  }));

  // One analytics event the first time someone moves a slider, so we can
  // see whether visitors actually use the tool (only sent with consent).
  const tracked = useRef(false);
  const noteUse = (field) => {
    if (!tracked.current) {
      tracked.current = true;
      trackEvent("where_do_i_stand_used", { field });
    }
  };
  const setAge = (v) => {
    noteUse("age");
    setAgeRaw(v);
  };
  const setAmount = (field, index) => {
    noteUse(field);
    setAmountsRaw((prev) => ({ ...prev, [field]: stops[field][index] }));
  };

  // Snap to the slider's own stops so the number shown is always one the
  // slider can land on.
  const idx = {
    monthlyIncome: nearestIndex(stops.monthlyIncome, amounts.monthlyIncome),
    monthlySavings: nearestIndex(stops.monthlySavings, Math.min(amounts.monthlySavings, amounts.monthlyIncome)),
    netWorth: nearestIndex(stops.netWorth, amounts.netWorth),
  };
  const income = stops.monthlyIncome[idx.monthlyIncome];
  const saving = Math.min(stops.monthlySavings[idx.monthlySavings], income);
  const netWorth = stops.netWorth[idx.netWorth];

  const r = useMemo(
    () =>
      calculateWhereDoIStand({
        age,
        monthlyIncome: income,
        monthlySavings: saving,
        investments: netWorth,
        debt: 0,
        currencyCode: currency,
      }),
    [age, income, saving, netWorth, currency],
  );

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
    <div className="rounded-lg bg-[#0e1512] p-5 dark:border dark:border-[#eef1ec]/10 sm:p-8">
      <p className="text-[13px] font-medium text-[#eef1ec]/55">Move the sliders</p>

      <div className="mt-4 space-y-4 sm:mt-6 sm:space-y-5">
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

      <div className="mt-5 border-t border-[#eef1ec]/10 pt-4 sm:mt-7 sm:pt-6">
        <p className="text-[13px] text-[#eef1ec]/55">You're richer than</p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3 leading-none">
          <span className="font-mono-tech text-[44px] font-medium tabular-nums text-[#34d399] sm:text-[64px]">
            {shownPct}%
          </span>
          <span className="text-[14px] text-[#eef1ec]/70 sm:text-[15px]">of adults in the world</span>
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="border-l-2 border-[#34d399]/50 pl-3">
            <p className="text-[12px] text-[#eef1ec]/55">Income</p>
            <p className="mt-0.5 text-[14px] text-[#eef1ec]">
              {r.incomeRank.percentile !== null ? (
                <>
                  Earns more than{" "}
                  <span className="font-mono-tech tabular-nums">{Math.round(r.incomeRank.percentile)}%</span>
                </>
              ) : (
                "—"
              )}
            </p>
          </div>
          <div className="border-l-2 border-[#34d399]/50 pl-3">
            <p className="text-[12px] text-[#eef1ec]/55">Financial age</p>
            <p className="mt-0.5 text-[14px] text-[#eef1ec]">
              <span className="font-mono-tech tabular-nums">{r.wealthAge}</span>{" "}
              <span className="text-[#eef1ec]/60">({ageNote})</span>
            </p>
          </div>
        </div>

        {r.checks.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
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

        <p className="mt-5 text-[12.5px] leading-6 text-[#eef1ec]/50">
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
