import Block from "@/components/plan/Block";

const W = 640;
const H = 300;
const BASE = 250;
const TALL = 215;

/**
 * One 3D column for each year. A year with nothing in it is a flat red tile.
 *
 * columns  [{ key, value, color, tick }]
 * at       how many columns are standing (a fraction is part-grown)
 * picked   index of the one column to keep bright
 */
export default function RetireColumns({ columns, at = columns.length, picked = null, label }) {
  const slot = W / columns.length;
  const half = Math.min(28, slot * 0.4);
  const deep = half / 2;
  const most = Math.max(1, ...columns.map((c) => c.value));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      {columns.map((c, i) => {
        const x = slot * (i + 0.5);
        const grown = Math.max(0, Math.min(1, at - i));
        const height = (Math.max(0, c.value) / most) * TALL * grown;
        const empty = c.value < 0.5 && grown > 0;
        const top = BASE - height - deep;
        return (
          <g key={c.key}>
            <Block x={x} y={BASE + 5} half={half * 1.14} height={5} color={empty ? "#a33c2b" : "#1d3a2e"} light={0.14} />
            <g opacity={picked === null || picked === i ? 1 : 0.72}>{height > 0 && <Block x={x} y={BASE} half={half} height={height} color={c.color} />}</g>
            {picked === i && <polygon points={`${x - 8},${top - 18} ${x + 8},${top - 18} ${x},${top - 6}`} fill="#eef1ec" />}
            {c.tick && (
              <text x={x} y={H - 6} textAnchor="middle" className="font-mono-tech" fontSize="19" fontWeight="600" fill="#eef1ec" fillOpacity={grown > 0 ? 0.85 : 0.4}>
                {c.tick}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
