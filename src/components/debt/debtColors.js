// Checked for colour-blind separation on the planner's dark panel, in this
// order. Past six debts the rest are grey: their names tell them apart.
const COLORS = ["#e76624", "#338ced", "#d28e05", "#9887ef", "#0aac23", "#e24d8b"];
const REST = "#8a968f";

export const debtColor = (debt) => COLORS[debt.color] ?? REST;

// The first colour no other debt is using, so one debt keeps its colour for
// as long as it's on the plan.
export function nextColor(debts) {
  const free = COLORS.findIndex((_, i) => !debts.some((d) => d.color === i));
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
