import { useId } from "react";

const W = 640;
const H = 386;
const [X, TOP] = [320, 170]; // the middle of the cake's top
const [RX, RY] = [262, 66];
const TALL = 118;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

const LIT = "#1fae7c";
const EXTRA = "#dc5a45";
const OUT = "#a9b3ab";

// Candles spread evenly over the top, like the seeds of a sunflower, so any
// number of them fits. The last ones are on the outside, where they show.
const spots = (n) =>
  Array.from({ length: n }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / n) * 0.93;
    return { i, x: X + Math.cos(i * GOLDEN) * r * RX, y: TOP + Math.sin(i * GOLDEN) * r * RY };
  }).sort((a, b) => a.y - b.y);

// The icing's lower edge: a row of drips along the front of the cake.
const DRIPS = 11;
const edge = (t) => [X - RX * Math.cos(t * Math.PI), TOP + RY * Math.sin(t * Math.PI)];
const icing = () => {
  let d = `M${X - RX},${TOP}`;
  for (let i = 0; i < DRIPS; i += 1) {
    const [x1, y1] = edge(i / DRIPS);
    const [x2, y2] = edge((i + 1) / DRIPS);
    const long = 26 + (i % 3) * 9;
    d += ` L${x1.toFixed(1)},${(y1 + 12).toFixed(1)} C${x1.toFixed(1)},${(y1 + long + 14).toFixed(1)} ${x2.toFixed(1)},${(y2 + long + 14).toFixed(1)} ${x2.toFixed(1)},${(y2 + 12).toFixed(1)}`;
  }
  return `${d} L${X + RX},${TOP} Z`;
};

/**
 * A birthday cake with a candle for every year.
 *
 * lit    candles burning
 * extra  how many of those are years the visitor hasn't lived yet (red)
 * out    candles blown out
 */
export default function Cake({ lit, extra = 0, out = 0, number, label }) {
  const side = useId();
  const total = lit + out;
  const size = total > 45 ? 0.82 : 1;
  const [w, h] = [9 * size, 50 * size];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      <defs>
        <linearGradient id={side}>
          <stop offset="0" stopColor="#d9a257" />
          <stop offset="0.45" stopColor="#c98d3f" />
          <stop offset="1" stopColor="#8f6128" />
        </linearGradient>
      </defs>
      <ellipse cx={X} cy={TOP + TALL + 8} rx={RX + 44} ry={RY + 14} fill="#1d3a2e" />
      <ellipse cx={X} cy={TOP + TALL + 2} rx={RX + 44} ry={RY + 14} fill="#2b5443" />
      <path d={`M${X - RX},${TOP} V${TOP + TALL} A${RX},${RY} 0 0 0 ${X + RX},${TOP + TALL} V${TOP} Z`} fill={`url(#${side})`} />
      <path d={icing()} fill="#efe3c8" />
      <ellipse cx={X} cy={TOP} rx={RX} ry={RY} fill="#fbf3e0" />
      <text x={X} y={TOP + TALL + RY - 20} textAnchor="middle" className="font-display" fontSize="50" fontWeight="800" fill="#fbf3e0">
        {number}
      </text>
      {spots(total).map(({ i, x, y }) => {
        const dark = i >= lit;
        const color = dark ? OUT : i >= lit - extra ? EXTRA : LIT;
        return (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={w * 0.8} ry={w * 0.3} fill="#000" opacity="0.13" />
            <rect x={x - w / 2} y={y - h} width={w} height={h} rx={w * 0.3} fill={color} />
            <rect x={x} y={y - h} width={w / 2} height={h} rx={w * 0.3} fill="#000" opacity="0.16" />
            <line x1={x} x2={x} y1={y - h} y2={y - h - 5} stroke="#3b2a18" strokeWidth="1.6" />
            {dark ? (
              <path d={`M${x},${y - h - 7} q-5,-7 0,-13 t0,-12`} fill="none" stroke="#eef1ec" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <>
                <path d={`M${x},${y - h - 21 * size} C${x + 8 * size},${y - h - 10 * size} ${x + 5 * size},${y - h - 2} ${x},${y - h - 2} C${x - 5 * size},${y - h - 2} ${x - 8 * size},${y - h - 10 * size} ${x},${y - h - 21 * size} Z`} fill="#f6b93b" />
                <ellipse cx={x} cy={y - h - 6 * size} rx={2.3 * size} ry={4 * size} fill="#fff3cf" />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
