import { planColor, shade } from "@/components/plan/colors";

const W = 640;
const H = 336;
const BASE = 282;
const TALL = 226;

const points = (...list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

function Block({ x, y, half, height, color, light = 0.36 }) {
  const deep = half / 2;
  return (
    <g>
      <polygon points={points([x - half, y - height], [x, y + deep - height], [x, y + deep], [x - half, y])} fill={color} />
      <polygon points={points([x + half, y - height], [x, y + deep - height], [x, y + deep], [x + half, y])} fill={shade(color, -0.34)} />
      <polygon points={points([x, y - deep - height], [x + half, y - height], [x, y + deep - height], [x - half, y - height])} fill={shade(color, light)} />
    </g>
  );
}

/**
 * Money year by year as 3D columns, stacked by what it's held in.
 *
 * years  [{ year, value, parts: [{ color, value }] }], [0] is the start
 * at     the year reached; between two years the next column is growing
 * start  the amount put in, drawn as a line across
 * most   the value that fills the height, so it doesn't rescale as it plays
 */
export default function YearBlocks({ years, at, start, most, label }) {
  const slot = W / years.length;
  const half = Math.min(30, slot * 0.37);
  const deep = half / 2;
  const scale = TALL / most;
  const line = BASE - start * scale;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      <defs>
        <radialGradient id="risk-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.5" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      {years.map((y, i) => {
        const x = slot * (i + 0.5);
        const grown = Math.max(0, Math.min(1, at - i + 1));
        const parts = y.parts.filter((p) => p.value > 0);
        return (
          <g key={y.year}>
            <ellipse cx={x + half * 0.4} cy={BASE + deep * 0.8} rx={half * 1.7} ry={deep * 1.6} fill="url(#risk-shadow)" />
            <Block x={x} y={BASE + 6} half={half * 1.22} height={6} color="#1d3a2e" light={0.14} />
            {grown > 0 &&
              parts.map((p, n) => {
                const below = parts.slice(0, n).reduce((sum, b) => sum + b.value, 0);
                return <Block key={p.color} x={x} y={BASE - below * scale * grown} half={half} height={Math.max(0.5, p.value * scale * grown)} color={planColor(p)} />;
              })}
            <text x={x} y={H - 6} textAnchor="middle" className="font-mono-tech" fontSize="21" fontWeight="600" fill="#eef1ec" fillOpacity={grown > 0 ? 0.85 : 0.35}>
              {y.label}
            </text>
          </g>
        );
      })}
      <line x1="0" x2={W} y1={line} y2={line} stroke="#fff" strokeOpacity="0.75" strokeWidth="2" strokeDasharray="7 7" />
    </svg>
  );
}
