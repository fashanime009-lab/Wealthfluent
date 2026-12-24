import { useLocation } from "react-router-dom";

/**
 * Numbers carried over from another page's link, as
 * state={{ prefill: { currency, values: { sip: { monthly: 5000 } } } }}.
 * They stay in this browser's history, never in the address. Returns the
 * values for one calculator, or nothing if the currency has since changed.
 */
export default function usePrefill(calculatorKey) {
  const prefill = useLocation().state?.prefill;
  return (currency) => (prefill?.currency === currency ? prefill.values?.[calculatorKey] ?? {} : {});
}
