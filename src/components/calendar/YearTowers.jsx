import Block from "@/components/plan/Block";
import { monthName } from "@/services/tools/months";
import { EXTRA, REGULAR } from "./kinds";

const W = 640;
const H = 300;
const FLOOR = 280;
const TALL = 232;
const HALF = 19;

// The ring at the height of that month's income, half behind and half in front.
function Ring({ x, y, part }) {
  const half = HALF * 1.2;
  return <polyline points={`${x - half},${y} ${x},${y + (part === "back" ? -half / 2 : half / 2)} ${x + half},${y}`} fill="none" stroke="#eef1ec" strokeWidth="2.5" strokeLinejoin="round" opacity={part === "back" ? 0.4 : 0.95} />;
}

/**
 * The next 12 months as towers: what goes out every month, and on top what
 * doesn't. With `aside`, the top is the same set-aside amount every month.
 */
export default function YearTowers({ year, aside = null, picked, onPick, fmt }) {
  const gap = W / year.length;
  const top = Math.max(1, ...year.map((m) => Math.max(m.income, m.out, aside === null ? 0 : m.regular + aside)));
  const h = (v) => (v * TALL) / top;
  const label = year.map((m) => `${monthName(m.month)}: ${fmt(aside === null ? m.out : m.regular + aside)} out, ${fmt(m.income)} in`).join(". ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      {year.map((m, i) => {
        const x = gap * (i + 0.5);
        const base = FLOOR - 4;
        const low = h(m.regular);
        const high = h(aside ?? m.extra);
        const ring = m.income > 0 ? base - h(m.income) : null;
        return (
          <g key={m.month} onClick={() => onPick(m.month)} className="cursor-pointer" opacity={m.month === picked ? 1 : 0.85}>
            <rect x={x - gap / 2} y="0" width={gap} height={H} fill="transparent" />
            <Block x={x} y={FLOOR} half={HALF * 1.22} height={4} color={m.month === picked ? "#34d399" : "#1d3a2e"} light={0.14} />
            {ring !== null && <Ring x={x} y={ring} part="back" />}
            {low > 0.5 && <Block x={x} y={base} half={HALF} height={low} color={REGULAR} />}
            {high > 0.5 && <Block x={x} y={base - low - 1} half={HALF} height={high} color={EXTRA} />}
            {ring !== null && <Ring x={x} y={ring} part="front" />}
          </g>
        );
      })}
    </svg>
  );
}
