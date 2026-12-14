import { Children, cloneElement, isValidElement } from "react";

// Wraps money amounts and percentages in the section text ("₹25,22,880",
// "$1,000,000", "12%") in a span with `cls`, walking into plain HTML
// elements (p, strong, li…) but not into components (links, tables) or
// formula boxes.
const RE = /((?:[₹$€£¥]|Rs\.?\s?)\s?\d[\d,.]*\d(?:\s?(?:lakh|crore|L|Cr|K|M|bn)\b)?|(?:[₹$€£¥])\s?\d|\b\d+(?:\.\d+)?\s?%)/g;

export function highlightNumbers(children, cls) {
  return Children.map(children, (c) => {
    if (typeof c === "string") {
      const parts = c.split(RE);
      if (parts.length === 1) return c;
      return parts.map((p, j) => (j % 2 ? <span key={j} className={cls}>{p}</span> : p));
    }
    if (
      isValidElement(c) &&
      typeof c.type === "string" &&
      c.props.children != null &&
      !/font-mono-tech/.test(c.props.className || "")
    ) {
      return cloneElement(c, undefined, highlightNumbers(c.props.children, cls));
    }
    return c;
  });
}
