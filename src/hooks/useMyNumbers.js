import { useEffect, useMemo, useRef, useState } from "react";
import { useSettings } from "@/context/SettingsContext";
import { defaultFor } from "@/data/calculatorDefaults";
import { boundsFor } from "@/data/calculatorFieldBounds";
import { useDefaultableValue } from "@/hooks/useDefaultableField";
import { trackEvent } from "@/lib/analytics";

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

// What was last entered, so coming back from a calculator finds the sliders as
// they were left. Held in memory only: a reload starts fresh.
let left = null;

/**
 * The four numbers at the top of the home page, which the whole page answers.
 * `idx` holds each money slider's position in its `stops`.
 */
export default function useMyNumbers() {
  const { currency } = useSettings().settings;
  const stops = useMemo(() => stopsFor(currency), [currency]);

  const [age, setAgeRaw] = useState(() => left?.age ?? defaultFor("wealthAge", "age", currency));
  // Money values follow the currency setting until the visitor moves a
  // slider (same behaviour as every calculator's defaults).
  const [amounts, setAmountsRaw] = useDefaultableValue((curr) => (left?.currency === curr && left.amounts) || ({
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

  useEffect(() => {
    if (tracked.current) left = { currency, age, amounts };
  }, [currency, age, amounts]);

  return { currency, age, income, saving, netWorth, stops, idx, setAge, setAmount };
}
