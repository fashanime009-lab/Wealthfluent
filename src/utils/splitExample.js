// Splits a calculator's example line into what you put in and what you
// get out: "₹1L → ₹2L in 5 yrs → 14.9% CAGR" becomes given "₹1L → ₹2L in
// 5 yrs", answer "14.9%", unit "CAGR". Lines with no arrow have no single
// answer, so they come back as `given` only.
export default function splitExample(text) {
  const i = text.lastIndexOf("→");
  if (i < 0) return { given: text.trim(), answer: null, unit: "" };
  const given = text.slice(0, i).trim();
  const rest = text.slice(i + 1).trim();
  // A worded answer ("Good fit") stays whole; only a figure gets a unit.
  if (!/\d/.test(rest.split(" ")[0])) return { given, answer: rest, unit: "" };
  const [answer, ...words] = rest.split(" ");
  return { given, answer, unit: words.join(" ") };
}
