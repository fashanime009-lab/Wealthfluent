// Share page for /net-worth-percentile, at /net-worth-percentile/share.
import { percentileShareHandler } from "./lib/percentileShare.js";

export default percentileShareHandler({
  page: "/net-worth-percentile",
  measure: "net worth",
  description: "See where your own net worth ranks — free global net worth percentile calculator, any currency, no signup.",
});
