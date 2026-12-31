import { shade } from "@/components/plan/colors";

const W = 640;
const H = 316;
const FLOOR = 214; // the front edge of the tiles
const [DX, DY] = [14, -40]; // how far a tile goes back
const THICK = 26;
const FEWEST = 13;

const GOOD = "#1fae7c";
const BAD = "#dc5a45";
const PLAIN = "#3b5a4d";
const YOU = "#efe3c8";

const at = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

function Pawn({ x, y, color }) {
  return (
    <g>
      <ellipse cx={x} cy={y + 2} rx="19" ry="7" fill="#000" opacity="0.3" />
      <path d={`M${x - 16},${y} C${x - 13},${y - 16} ${x - 6},${y - 20} ${x - 5},${y - 38} L${x + 5},${y - 38} C${x + 6},${y - 20} ${x + 13},${y - 16} ${x + 16},${y} A16,6 0 0 1 ${x - 16},${y} Z`} fill={color} />
      <path d={`M${x + 2},${y - 38} L${x + 5},${y - 38} C${x + 6},${y - 20} ${x + 13},${y - 16} ${x + 16},${y} A16,6 0 0 1 ${x + 3},${y + 6} C${x + 7},${y - 12} ${x + 2},${y - 24} ${x + 2},${y - 38} Z`} fill={shade(color, -0.3)} />
      <circle cx={x} cy={y - 46} r="13" fill={color} />
      <path d={`M${x + 3},${y - 58.6} A13,13 0 0 1 ${x + 3},${y - 33.4} A17,17 0 0 0 ${x + 3},${y - 58.6} Z`} fill={shade(color, -0.3)} />
      <circle cx={x - 4} cy={y - 51} r="3.2" fill={shade(color, 0.6)} />
    </g>
  );
}

/**
 * The visitor and their money as two pieces on a track of ages. Each reason
 * is a jump: jumps [{ name, years }], where years below zero go younger.
 */
export default function AgeTrack({ age, wealthAge, jumps, label }) {
  const stops = jumps.reduce((list, j) => [...list, list.at(-1) + j.years], [age]);
  let low = Math.min(...stops, wealthAge) - 1;
  let high = Math.max(...stops, wealthAge) + 1;
  while (high - low + 1 < FEWEST) {
    low -= 1;
    if (high - low + 1 < FEWEST) high += 1;
  }
  low = Math.max(1, low);
  const tiles = Array.from({ length: high - low + 1 }, (_, i) => low + i);
  const size = (W - DX - 4) / tiles.length;
  const left = (n) => 2 + (n - low) * size;
  const middle = (n) => left(n) + size / 2 + DX / 2;
  const top = FLOOR + DY / 2;
  const younger = wealthAge < age;
  const between = (n) => (younger ? n >= wealthAge && n < age : n > age && n <= wealthAge);
  const tone = younger ? GOOD : BAD;
  const same = wealthAge === age;
  const rest = top - 62; // where a jump starts and lands, above the pieces
  const arcs = jumps
    .map((j, i) => ({ ...j, from: middle(stops[i]), to: middle(stops[i + 1]), peak: rest - 40 - i * 44, color: j.years < 0 ? "#34d399" : "#f08a75" }))
    .filter((j) => j.years);
  const text = { className: "font-display", textAnchor: "middle", fontWeight: "700", fill: "#eef1ec", stroke: "#0f201a", strokeWidth: "5", paintOrder: "stroke" };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      {tiles.map((n) => {
        const color = between(n) ? tone : n === age ? "#8b7f63" : PLAIN;
        const [x, x2] = [left(n) + 1.5, left(n) + size - 1.5];
        return (
          <g key={n}>
            <polygon points={at([[x, FLOOR], [x2, FLOOR], [x2 + DX, FLOOR + DY], [x + DX, FLOOR + DY]])} fill={shade(color, 0.12)} />
            <polygon points={at([[x, FLOOR], [x2, FLOOR], [x2, FLOOR + THICK], [x, FLOOR + THICK]])} fill={shade(color, -0.3)} />
            <text x={(x + x2) / 2} y={FLOOR + 19} textAnchor="middle" className="font-mono-tech" fontSize={size > 32 ? 16 : 13} fontWeight="700" fill="#eef1ec" fillOpacity={between(n) || n === age ? 1 : 0.6}>
              {n}
            </text>
          </g>
        );
      })}
      {arcs.map((a) => (
        <g key={a.name}>
          <path d={`M${a.from},${rest} C${a.from},${a.peak} ${a.to},${a.peak} ${a.to},${rest}`} fill="none" stroke={a.color} strokeWidth="3.5" strokeDasharray="2 8" strokeLinecap="round" />
          <polygon points={at([[a.to - 7, rest - 5], [a.to + 7, rest - 5], [a.to, rest + 6]])} fill={a.color} />
        </g>
      ))}
      {/* After every line, so none of them crosses a name. */}
      {arcs.map((a) => (
        <text key={a.name} {...text} strokeWidth="9" x={(a.from + a.to) / 2} y={a.peak + 4} fontSize="19" fill={a.color}>{`${a.name} ${a.years < 0 ? "−" : "+"}${Math.abs(a.years)}`}</text>
      ))}
      <Pawn x={middle(age) + (same ? 12 : 0)} y={top + 6} color={YOU} />
      <Pawn x={middle(wealthAge) - (same ? 12 : 0)} y={top + 6} color={same ? GOOD : tone} />
      <text {...text} x={middle(age)} y={FLOOR + THICK + 26} fontSize="19">You</text>
      <text {...text} x={Math.min(W - 60, Math.max(60, middle(wealthAge)))} y={FLOOR + THICK + 50} fontSize="19" fill={younger || same ? "#34d399" : "#f08a75"}>Your money</text>
    </svg>
  );
}
