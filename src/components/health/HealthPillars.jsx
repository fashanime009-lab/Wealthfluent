import { shade } from "@/components/plan/colors";
import { partColor } from "./parts";

const W = 640;
const H = 380;
const FLOOR = 326; // where the columns stand
const TALL = 190; // a full column: 25 points
const ROOF = FLOOR - TALL; // underside of the roof
const RX = 38;
const RY = 11;
const X = [122, 254, 386, 518];

/**
 * The score as a building: four columns holding up a roof. A column's height
 * is that part's points, so a weak part leaves a gap under the roof.
 *
 * parts  [{ key, points: 0 to 25, before: points at the last checkup or null }]
 */
export default function HealthPillars({ parts, score, label }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      <defs>
        <radialGradient id="health-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="health-roof" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f1e6" />
          <stop offset="1" stopColor="#cfd3c4" />
        </linearGradient>
        {parts.map((p) => {
          const color = partColor(p.points);
          return (
            <linearGradient key={p.key} id={`health-${p.key}`}>
              <stop offset="0" stopColor={shade(color, -0.32)} />
              <stop offset="0.3" stopColor={shade(color, 0.22)} />
              <stop offset="0.6" stopColor={color} />
              <stop offset="1" stopColor={shade(color, -0.45)} />
            </linearGradient>
          );
        })}
      </defs>

      {/* Steps */}
      <ellipse cx={W / 2} cy={FLOOR + 34} rx={320} ry={30} fill="url(#health-shadow)" />
      <path d={`M36 ${FLOOR + 30}L62 ${FLOOR + 8}H578L604 ${FLOOR + 30}Z`} fill="#3a5a4b" />
      <path d={`M36 ${FLOOR + 30}H604V${FLOOR + 44}H36Z`} fill="#1d3329" />
      <path d={`M56 ${FLOOR + 13}L84 ${FLOOR - 14}H556L584 ${FLOOR + 13}Z`} fill="#4a6d5d" />
      <path d={`M56 ${FLOOR + 13}H584V${FLOOR + 25}H56Z`} fill="#28443a" />

      {parts.map((p, i) => {
        const x = X[i];
        const height = (p.points / 25) * TALL;
        const top = FLOOR - height;
        const color = partColor(p.points);
        const full = p.points >= 24.99;
        const mark = p.before === null || p.before === undefined ? null : FLOOR - (p.before / 25) * TALL;
        return (
          <g key={p.key}>
            <ellipse cx={x + 10} cy={FLOOR + 3} rx={RX * 1.35} ry={RY * 1.3} fill="url(#health-shadow)" />
            {/* The part still missing */}
            {!full && (
              <g fill="none" stroke="#eef1ec" strokeOpacity="0.3" strokeDasharray="4 5" strokeWidth="1.5">
                <path d={`M${x - RX} ${top}V${ROOF}M${x + RX} ${top}V${ROOF}`} />
                <ellipse cx={x} cy={ROOF + 2} rx={RX} ry={RY} />
              </g>
            )}
            {height > 0.5 && (
              <g>
                <path d={`M${x - RX} ${top}V${FLOOR}A${RX} ${RY} 0 0 0 ${x + RX} ${FLOOR}V${top}Z`} fill={`url(#health-${p.key})`} />
                {/* Grooves, closer together towards the edges as on a round column */}
                {[-0.86, -0.55, -0.19, 0.19, 0.55, 0.86].map((f) => {
                  const drop = RY * Math.sqrt(1 - f * f);
                  return <path key={f} d={`M${x + RX * f} ${top + drop}V${FLOOR + drop}`} stroke={shade(color, -0.4)} strokeOpacity="0.45" strokeWidth="2" />;
                })}
              </g>
            )}
            <ellipse cx={x} cy={height > 0.5 ? top : FLOOR} rx={RX} ry={RY} fill={height > 0.5 ? shade(color, 0.42) : "#28443a"} />
            {/* Where it stood last time */}
            {mark !== null && Math.abs(p.before - p.points) >= 0.5 && (
              <path d={`M${x - RX - 7} ${mark}A${RX + 7} ${RY + 2} 0 0 0 ${x + RX + 7} ${mark}`} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
            )}
          </g>
        );
      })}

      {/* Roof: beam, then the gable with the score on it */}
      <path d={`M58 ${ROOF - 20}H582V${ROOF}H58Z`} fill="#dfe1d4" />
      <path d={`M58 ${ROOF - 5}H582V${ROOF}H58Z`} fill="#a9b0a0" />
      <path d={`M40 ${ROOF - 32}H600V${ROOF - 20}H40Z`} fill="#c3c8b8" />
      <path d={`M40 ${ROOF - 32}L320 6L600 ${ROOF - 32}Z`} fill="#b3b9a8" />
      <path d={`M94 ${ROOF - 38}L320 24L546 ${ROOF - 38}Z`} fill="url(#health-roof)" />
      <path d={`M40 ${ROOF - 32}L320 6L600 ${ROOF - 32}`} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2.5" strokeLinejoin="round" />
      <text x="320" y={ROOF - 48} textAnchor="middle" className="font-display" fontSize="42" fontWeight="800" letterSpacing="-1" fill="#14291f">
        {score}
      </text>
    </svg>
  );
}
