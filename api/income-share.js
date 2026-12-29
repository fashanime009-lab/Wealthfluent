// Share page for /income-percentile, at /income-percentile/share.
import { percentileShareHandler } from "./lib/percentileShare.js";

export default percentileShareHandler({
  page: "/income-percentile",
  ogQuery: "&type=income",
  measure: "income",
  description: "See where your own income ranks — free global income percentile calculator, any currency, no signup.",
});
