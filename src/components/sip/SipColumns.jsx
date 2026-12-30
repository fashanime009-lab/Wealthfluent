import Block from "@/components/plan/Block";
import { GROWTH, LOSS, PUT_IN } from "./colors";

const W = 640;
const H = 300;
const BASE = 250;
const TALL = 215;

/**
 * SIPs as 3D columns: money put in, with the growth on top. `top` recolours
 * the upper part, for columns split some other way.
 *
 * columns  [{ key, invested, value, tick }]; `tick` is the label below, if any
 * at       how many columns have grown so far (a fraction is part-grown)
 * picked   index of the one column to keep bright
 * line     an amount to mark across all of them
 */
export default function SipColumns({ columns, at = columns.length, picked = null, line = null, top = GROWTH, label }) {
  const slot = W / columns.length;
  const half = Math.min(28, slot * 0.4);
  const deep = half / 2;
  const most = Math.max(1, line ?? 0, ...columns.map((c) => Math.max(c.value, 0)));
  const lineY = line === null ? 0 : BASE - (line / most) * TALL;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      {columns.map((c, i) => {
        const x = slot * (i + 0.5);
        const grown = Math.max(0, Math.min(1, at - i));
        const lost = c.value < c.invested - 0.5;
        const low = (Math.min(c.invested, c.value) / most) * TALL * grown;
        const high = (Math.max(0, c.value - c.invested) / most) * TALL * grown;
        return (
          <g key={c.key}>
            <Block x={x} y={BASE + 5} half={half * 1.14} height={5} color="#1d3a2e" light={0.14} />
            <g opacity={picked === null || picked === i ? 1 : 0.72}>
              {low > 0 && <Block x={x} y={BASE} half={half} height={low} color={lost ? LOSS : PUT_IN} />}
              {high > 0 && <Block x={x} y={BASE - low} half={half} height={high} color={top} />}
            </g>
            {picked === i && <polygon points={`${x - 8},${BASE - low - high - deep - 18} ${x + 8},${BASE - low - high - deep - 18} ${x},${BASE - low - high - deep - 6}`} fill="#eef1ec" />}
            {c.tick && (
              <text x={x} y={H - 6} textAnchor="middle" className="font-mono-tech" fontSize="19" fontWeight="600" fill="#eef1ec" fillOpacity={grown > 0 ? 0.85 : 0.4}>
                {c.tick}
              </text>
            )}
          </g>
        );
      })}
      {line !== null && <line x1="0" x2={W} y1={lineY} y2={lineY} stroke="#eef1ec" strokeWidth="2" strokeDasharray="7 6" />}
    </svg>
  );
}
