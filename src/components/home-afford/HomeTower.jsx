import Block from "@/components/plan/Block";
import { shade } from "@/components/plan/colors";
import { COLORS } from "./colors";

const W = 640;
const H = 400;
const BASE = 338;
const TALL = 236;
const X = 320;
const HALF = 104;
const DEEP = HALF / 2;
const FLOORS = 12;

const points = (...list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

// Windows on both faces of one floor.
function Windows({ y, height }) {
  const h = height * 0.5;
  const spots = [0.2, 0.5, 0.8];
  const w = 0.075;
  return (
    <g fill="#fff" fillOpacity="0.5">
      {spots.flatMap((t) =>
        [-1, 1].map((side) => {
          const at = (k, up) => [X + side * HALF * (1 - k), y + DEEP * k - height * 0.25 - up];
          return <polygon key={`${side}${t}`} fillOpacity={side < 0 ? 0.55 : 0.28} points={points(at(t - w, 0), at(t + w, 0), at(t + w, h), at(t - w, h))} />;
        }),
      )}
    </g>
  );
}

function Label({ y, side, title, value, color }) {
  const edge = side === "left" ? 0 : W;
  const inner = X + (side === "left" ? -1 : 1) * (HALF + 8);
  const anchor = side === "left" ? "start" : "end";
  return (
    <g>
      <line x1={edge} x2={inner} y1={y} y2={y} stroke={color} strokeWidth="2" strokeDasharray="6 5" />
      <text x={edge} y={y - 36} textAnchor={anchor} fontSize="22" fontWeight="600" fill="#eef1ec" fillOpacity="0.75">
        {title}
      </text>
      <text x={edge} y={y - 10} textAnchor={anchor} className="font-mono-tech" fontSize="24" fontWeight="700" fill="#eef1ec">
        {value}
      </text>
    </g>
  );
}

/**
 * The home as a 3D building, as tall as its price. Gold floors are the down
 * payment, green ones the loan the income can carry, red ones the part above
 * that. Outlined floors on top are room still left.
 */
export default function HomeTower({ price, down, limit, fmt, label }) {
  const most = Math.max(price, limit, 1);
  const px = TALL / most;
  const unit = most / FLOORS;
  const paid = Math.min(down, price);
  const carried = Math.max(paid, Math.min(price, limit));

  // Cut at every floor and wherever the colour changes.
  const cuts = [...new Set([...Array.from({ length: FLOORS + 1 }, (_, i) => i * unit), paid, carried, price])]
    .filter((v) => v <= price)
    .sort((a, b) => a - b);
  const floors = cuts.slice(1).map((top, i) => {
    const bottom = cuts[i];
    const mid = (top + bottom) / 2;
    return { bottom, height: (top - bottom) * px, color: mid < paid ? COLORS.down : mid < carried ? COLORS.loan : COLORS.over };
  });

  const roofY = BASE - price * px;
  const limitY = BASE - limit * px;
  const roof = floors.at(-1)?.color ?? COLORS.loan;
  const edges = (y) => points([X - HALF, y], [X, y + DEEP], [X + HALF, y]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      <ellipse cx={X + 26} cy={BASE + 34} rx={HALF * 1.7} ry={DEEP * 1.15} fill="#000" fillOpacity="0.16" />
      <Block x={X} y={BASE + 8} half={HALF * 1.24} height={8} color="#1d3a2e" light={0.14} />
      {price > 0 &&
        floors.map((f) => (
          <g key={f.bottom}>
            <Block x={X} y={BASE - f.bottom * px} half={HALF} height={f.height} color={f.color} light={0.2} />
            {f.height > 11 && <Windows y={BASE - f.bottom * px} height={f.height} />}
            <polyline points={edges(BASE - f.bottom * px)} fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="1.5" />
          </g>
        ))}
      {price > 0 && (
        <g>
          <polygon points={points([X - HALF * 1.08, roofY], [X, roofY + DEEP * 1.08], [X, roofY - 46])} fill={shade(roof, 0.2)} />
          <polygon points={points([X + HALF * 1.08, roofY], [X, roofY + DEEP * 1.08], [X, roofY - 46])} fill={shade(roof, -0.45)} />
        </g>
      )}
      {limit > price && (limit - price) * px > 6 && (
        <g fill="none" stroke="#6ddfb0" strokeOpacity="0.75" strokeWidth="2" strokeDasharray="5 6">
          <polygon points={points([X - HALF, limitY], [X, limitY + DEEP], [X + HALF, limitY], [X, limitY - DEEP])} />
          <line x1={X - HALF} x2={X - HALF} y1={roofY} y2={limitY} />
          <line x1={X + HALF} x2={X + HALF} y1={roofY} y2={limitY} />
        </g>
      )}
      <Label side="left" y={roofY} title="This home" value={fmt(price)} color="#eef1ec" />
      <Label side="right" y={limitY} title="Your limit" value={fmt(limit)} color="#6ddfb0" />
    </svg>
  );
}
