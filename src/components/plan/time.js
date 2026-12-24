const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// "9 months", "2 years 3 months"
export function inYears(months) {
  if (months < 24) return plural(months, "month");
  const rest = months % 12;
  return `${plural(Math.floor(months / 12), "year")}${rest ? ` ${plural(rest, "month")}` : ""}`;
}
