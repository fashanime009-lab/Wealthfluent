import { shade } from "@/components/plan/colors";
import { MISSED, RAISES, START } from "./colors";

const W = 640;
const H = 392;
const TALL = 150;
// Each step's depth (towards the viewer) and how much the flight drifts up.
const [DX, DY] = [90, 38];
const DRIFT = 0.28;
const LEFT = 6;
const FLOOR = 318;

const face = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/**
 * The monthly SIP as a staircase: one step a year, as high as that year's SIP.
 * Green is the amount it started at and blue is what the raises added.
 *
 * at       how many steps are built so far (a fraction is part-built)
 * skipped  years whose raise is missed, with a grey top
 */
export default function Stairs({ amounts, at, skipped, first, last, label }) {
  const run = (W - LEFT * 2 - DX) / amounts.length;
  const most = Math.max(1, ...amounts);
  const every = amounts.length <= 10 ? 1 : amounts.length <= 20 ? 2 : 5;
  const corner = (i) => [LEFT + run * i, FLOOR - run * i * DRIFT];
  const high = (i) => (amounts[i] / most) * TALL * Math.max(0, Math.min(1, at - i));

  const step = (i) => {
    const [x, y] = corner(i);
    const [x2, y2] = corner(i + 1);
    const up = high(i);
    const base = Math.min(up, (amounts[0] / most) * TALL);
    const riser = (from, to) => face([[x, y - from], [x + DX, y + DY - from], [x + DX, y + DY - to], [x, y - to]]);
    const side = (from, to) => face([[x + DX, y + DY - from], [x2 + DX, y2 + DY - from], [x2 + DX, y2 + DY - to], [x + DX, y + DY - to]]);
    const top = (h) => face([[x, y - h], [x2, y2 - h], [x2 + DX, y2 + DY - h], [x + DX, y + DY - h]]);
    const raised = up > base + 0.01;
    const topColor = skipped.has(i + 1) ? MISSED : raised ? RAISES : START;
    return (
      <g key={i}>
        <polygon points={top(0)} fill="#1d3a2e" />
        {up > 0 && (
          <>
            <polygon points={riser(0, base)} fill={START} />
            <polygon points={side(0, base)} fill={shade(START, -0.34)} />
            {raised && <polygon points={riser(base, up)} fill={RAISES} />}
            {raised && <polygon points={side(base, up)} fill={shade(RAISES, -0.34)} />}
            <polygon points={top(up)} fill={shade(topColor, 0.36)} />
            {/* A thin joint, so the steps can be counted. */}
            {i > 0 && run > 14 && <line x1={x + DX} x2={x + DX} y1={y + DY} y2={y + DY - up} stroke="#0f201a" strokeOpacity="0.45" />}
          </>
        )}
      </g>
    );
  };

  const end = amounts.length - 1;
  const endY = corner(end)[1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      {/* The furthest step first, so nearer ones cover it. */}
      {amounts.map((_, i) => step(end - i))}
      {amounts.map((_, i) => {
        const year = i + 1;
        if (year !== 1 && every > 1 && (year % every || year < 3)) return null;
        const [x, y] = corner(i);
        return (
          <text key={year} x={x + DX + run / 2} y={y + DY + 24 - run * 0.14} textAnchor="middle" className="font-mono-tech" fontSize="18" fontWeight="600" fill="#eef1ec" fillOpacity={at > i ? 0.85 : 0.4}>
            {year}
          </text>
        );
      })}
      <g className="font-mono-tech" fontSize="21" fontWeight="700" fill="#eef1ec">
        <text x={LEFT} y={FLOOR - high(0) - 44}>{first}</text>
        {amounts.length > 1 && at >= amounts.length && <text x={W} y={endY - high(end) - run * DRIFT - 14} textAnchor="end">{last}</text>}
      </g>
    </svg>
  );
}
