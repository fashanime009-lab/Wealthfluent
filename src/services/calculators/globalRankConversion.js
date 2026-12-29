// The one place that turns a visitor's money into the dollars a global
// curve is measured in. Every page that shows a world rank, or a world
// threshold in the visitor's currency, converts through these functions,
// so two pages can't disagree about the same amount.
//
// Income and wealth need different dollars, because their sources do:
//   - Wealth (UBS Global Wealth Report) is in US dollars at market
//     exchange rates.
//   - Income (World Inequality Report, IMF world GDP) is in PPP
//     ("international") dollars, which correct for price differences
//     between countries.
//
// See AUDIT-global-percentile.md for the sources and the working.

// Approximate, fixed conversion to USD — NOT a live exchange rate, but a
// real one: Federal Reserve H.10 noon buying rates, 18 Sep 2026. Good
// enough to place a figure on a global curve; not precise enough for
// anything that needs today's actual rate. Update this table periodically
// rather than treating it as permanent.
export const USD_CONVERSION_RATES = {
  USD: 1,
  EUR: 1.15,
  GBP: 1.34,
  INR: 0.0104,
  JPY: 0.0064,
  AUD: 0.71,
  CAD: 0.714,
};

// PPP conversion factors: how much local currency buys what $1 buys in the
// US. USD is 1 by definition. The rest stay null until confirmed.
export const PPP_LOCAL_PER_INTL_DOLLAR = {
  USD: 1,
  EUR: null, // TODO: NEEDS NISHIT TO CONFIRM (no euro-area figure from the World Bank: pick a country or another source)
  GBP: null, // TODO: NEEDS NISHIT TO CONFIRM
  INR: null, // TODO: NEEDS NISHIT TO CONFIRM
  JPY: null, // TODO: NEEDS NISHIT TO CONFIRM
  AUD: null, // TODO: NEEDS NISHIT TO CONFIRM
  CAD: null, // TODO: NEEDS NISHIT TO CONFIRM
};

// All or nothing: with only some factors filled in, visitors in different
// currencies would be ranked by different methods.
export function isPppReady(factors = PPP_LOCAL_PER_INTL_DOLLAR) {
  return Object.keys(USD_CONVERSION_RATES).every((code) => factors[code] > 0);
}

// Market-rate US dollars in one unit of the currency. For net worth.
export function wealthUsdPerUnit(currencyCode) {
  return USD_CONVERSION_RATES[currencyCode] ?? 1;
}

// PPP dollars in one unit of the currency. For income. Until every factor
// is confirmed this returns the market rate, which is what the site has
// always used, so results don't change by surprise.
export function incomeIntlDollarsPerUnit(currencyCode, factors = PPP_LOCAL_PER_INTL_DOLLAR) {
  if (!isPppReady(factors)) return wealthUsdPerUnit(currencyCode);
  return 1 / (factors[currencyCode] ?? 1);
}
