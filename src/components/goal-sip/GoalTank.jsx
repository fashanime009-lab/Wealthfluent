import { shade } from "@/components/plan/colors";
import { GROWTH, PUT_IN, SAVED } from "./colors";

const W = 640;
const H = 400;
const TALL = 270;
// The tank's middle, half its width and half its depth.
const [X, Y, HALF, DEEP] = [330, 350, 240, 34];

const at = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const lid = (y) => at([[X, y - DEEP], [X + HALF, y], [X, y + DEEP], [X - HALF, y]]);
const left = (low, high) => at([[X - HALF, low], [X, low + DEEP], [X, high + DEEP], [X - HALF, high]]);
const right = (low, high) => at([[X + HALF, low], [X, low + DEEP], [X, high + DEEP], [X + HALF, high]]);

/**
 * The goal as a glass tank, as tall as its final price. It fills with today's
 * savings, what is paid in and growth, while the price line climbs from
 * today's price to the final one. `today` marks the price it started at:
 * { price, label }.
 */
export default function GoalTank({ saved, paid, growth, price, final, priceLabel, today = null, label }) {
  const scale = TALL / Math.max(1, final, saved + paid + growth);
  const layers = [
    { key: "saved", amount: saved, color: SAVED },
    { key: "paid", amount: paid, color: PUT_IN },
    { key: "growth", amount: growth, color: GROWTH },
  ].filter((l) => l.amount * scale > 0.2);
  let y = Y;
  const top = Y - final * scale;
  const line = Y - price * scale;
  const first = today && Y - today.price * scale;
  const text = { className: "font-mono-tech", fontWeight: "700", fill: "#eef1ec", stroke: "#0f201a", strokeWidth: "5", paintOrder: "stroke" };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      <polygon points={lid(Y)} fill="#1d3a2e" />
      <g stroke="#eef1ec" strokeOpacity="0.28" fill="none">
        <polyline points={at([[X - HALF, top], [X, top - DEEP], [X + HALF, top]])} />
        <line x1={X} x2={X} y1={top - DEEP} y2={Y - DEEP} />
      </g>
      {layers.map((l) => {
        const low = y;
        y -= l.amount * scale;
        return (
          <g key={l.key}>
            <polygon points={left(low, y)} fill={l.color} />
            <polygon points={right(low, y)} fill={shade(l.color, -0.34)} />
            <polygon points={lid(y)} fill={shade(l.color, 0.36)} />
          </g>
        );
      })}
      <g stroke="#eef1ec" strokeOpacity="0.45" fill="#eef1ec" fillOpacity="0.04">
        <polygon points={left(Y, top)} />
        <polygon points={right(Y, top)} />
      </g>
      <polyline points={at([[X - HALF, line], [X, line + DEEP], [X + HALF, line]])} fill="none" stroke="#eef1ec" strokeWidth="3" strokeDasharray="9 7" />
      {/* Only while there's room between the two lines. */}
      {today && first - line > 46 && (
        <>
          <polyline points={at([[X - HALF, first], [X, first + DEEP], [X + HALF, first]])} fill="none" stroke="#eef1ec" strokeOpacity="0.75" strokeWidth="1.5" />
          <text {...text} x={X - HALF + 10} y={first - 10} fontSize="18">{today.label}</text>
        </>
      )}
      <text {...text} x={X - HALF} y={line - DEEP - 8} fontSize="21">{priceLabel}</text>
    </svg>
  );
}
