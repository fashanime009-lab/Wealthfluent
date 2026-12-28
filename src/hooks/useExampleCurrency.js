import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";
import { incomeIntlDollarsPerUnit, wealthUsdPerUnit } from "@/services/calculators/globalRankConversion";

// Most CATEGORY_DATA `example` entries were originally written in INR.
// Rather than a literal currency-symbol swap (which would leave a "₹30L
// loan" looking like a "$3,000,000 loan"), `inr(rupees)` scales the rupee
// amount to a round, realistic one in the viewer's selected currency (see
// utils/exampleAmounts.js). The two global-percentile
// examples are natively USD (the UBS/WID reference data they're built on
// is dollar-denominated) and are facts, so `usd(dollars)` uses the real
// exchange rate, and `intl(dollars)` does the same for world income figures
// (see globalRankConversion.js for why the two differ). `fmt` compact-formats the
// result (lakh/crore for INR, K/M/B for everything else — see
// utils/currency.js). Shared by the /calculators listing and the
// homepage's calculator spotlight, which both render the same
// CATEGORY_DATA examples.
export default function useExampleCurrency() {
  const { settings } = useSettings();
  const inr = (rupees) => exampleAmount(rupees, settings.currency);
  const usd = (dollars) => Math.round(dollars / wealthUsdPerUnit(settings.currency));
  const intl = (dollars) => Math.round(dollars / incomeIntlDollarsPerUnit(settings.currency));
  const fmt = (v) => formatCurrency(v, settings.currency, true);
  return { inr, usd, intl, fmt };
}
