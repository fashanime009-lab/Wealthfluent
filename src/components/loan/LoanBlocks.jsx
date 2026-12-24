import Block from "@/components/plan/Block";
import { GOLD, GREEN } from "./colors";

const W = 640;
const H = 300;
const BASE = 250;
const TALL = 205;

/**
 * A loan as 3D columns, one per year: what that year's payments took off the
 * loan, with the interest on top. Years an extra payment saves stay empty.
 *
 * years  [{ year, interest, principal }]
 * term   how many years the loan was taken for
 * at     the year reached; the next column is part-grown while playing
 */
export default function LoanBlocks({ years, term, at, label }) {
  const slot = W / term;
  const half = Math.min(28, slot * 0.4);
  const deep = half / 2;
  const most = Math.max(1, ...years.map((y) => y.interest + y.principal));
  const every = term <= 10 ? 1 : term <= 20 ? 2 : 5;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      {Array.from({ length: term }, (_, i) => {
        const x = slot * (i + 0.5);
        const y = years[i];
        const grown = Math.max(0, Math.min(1, at - i));
        const low = y ? (y.principal / most) * TALL * grown : 0;
        const high = y ? (y.interest / most) * TALL * grown : 0;
        return (
          <g key={i}>
            <ellipse cx={x + half * 0.4} cy={BASE + deep * 0.8} rx={half * 1.6} ry={deep * 1.5} fill="#000" fillOpacity="0.16" />
            <Block x={x} y={BASE + 5} half={half * 1.14} height={5} color="#1d3a2e" light={0.14} />
            {low > 0 && <Block x={x} y={BASE} half={half} height={low} color={GREEN} />}
            {high > 0 && <Block x={x} y={BASE - low} half={half} height={high} color={GOLD} />}
            {(i === 0 || (i + 1 > 2 && (i + 1) % every === 0) || every === 1) && (
              <text x={x} y={H - 6} textAnchor="middle" className="font-mono-tech" fontSize="19" fontWeight="600" fill="#eef1ec" fillOpacity={grown > 0 ? 0.85 : 0.4}>
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
