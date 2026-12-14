import { useLocation } from "react-router-dom";
import RelatedCards from "./RelatedCards";
import { getCalculatorRelated } from "@/data/recommendations/calculatorRecommendations";

/**
 * The "Related" block at the end of a calculator page. It reads the current
 * route and looks it up in src/data/recommendations/calculatorRecommendations.js,
 * so a page just renders <RelatedLinks /> — the links themselves live in data.
 * Renders nothing when the route has no entry.
 */
export default function RelatedLinks() {
  const { pathname } = useLocation();
  const items = getCalculatorRelated(pathname);

  if (items.length === 0) return null;

  return <RelatedCards items={items} />;
}
