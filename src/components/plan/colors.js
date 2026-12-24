// The planning tools' colours for debts and goals. Checked for colour-blind
// separation on their dark panel, in this order. Past six the rest are grey:
// their names tell them apart.
const COLORS = ["#e76624", "#338ced", "#d28e05", "#9887ef", "#0aac23", "#e24d8b"];
const REST = "#8a968f";

export const planColor = (item) => COLORS[item.color] ?? REST;

// The first colour nothing else is using, so an item keeps its colour for as
// long as it's on the plan.
export function nextColor(items) {
  const free = COLORS.findIndex((_, i) => !items.some((d) => d.color === i));
  return free === -1 ? COLORS.length : free;
}

// Lighter (amount > 0) or darker (< 0), for the sides of a 3D block.
export function shade(hex, amount) {
  const to = amount > 0 ? 255 : 0;
  const mix = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(c + (to - c) * Math.abs(amount)).toString(16).padStart(2, "0");
  });
  return `#${mix.join("")}`;
}
