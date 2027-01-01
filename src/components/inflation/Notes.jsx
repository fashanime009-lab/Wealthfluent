import { shade } from "@/components/plan/colors";

const W = 640;
const H = 380;
// A banknote is drawn flat, 200 by 100, and laid down by these two directions.
const U = [1.62, 0.5];
const V = [-1.12, 0.62];
const NOTE = "#1fae7c";
const MORE = "#e9ad2c";

const at = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** One note with its top left corner at (x, y). `part` cuts off its far end. */
function Note({ x, y, size = 1, part = 1, thick, color, symbol = null }) {
  const [wide, tall] = [200 * size * part, 100 * size];
  const p = (a, b) => [x + a * U[0] + b * V[0], y + a * U[1] + b * V[1]];
  const down = ([a, b]) => [a, b + thick];
  const [b, c, d] = [p(wide, 0), p(wide, tall), p(0, tall)];
  return (
    <g>
      <polygon points={at([d, c, down(c), down(d)])} fill={shade(color, -0.22)} />
      <polygon points={at([c, b, down(b), down(c)])} fill={shade(color, -0.42)} />
      <g transform={`matrix(${U[0] * size} ${U[1] * size} ${V[0] * size} ${V[1] * size} ${x} ${y})`}>
        <rect width={200 * part} height="100" fill={shade(color, 0.3)} />
        {symbol && part > 0.99 && (
          <>
            <rect x="8" y="8" width="184" height="84" fill="none" stroke={shade(color, -0.25)} strokeWidth="2.5" />
            <circle cx="100" cy="50" r="27" fill={shade(color, -0.12)} />
            <text x="100" y="62" textAnchor="middle" className="font-display" fontSize="35" fontWeight="800" fill={shade(color, 0.75)}>{symbol}</text>
            {[28, 172].map((cx) => (
              <circle key={cx} cx={cx} cy="50" r="8" fill={shade(color, -0.12)} />
            ))}
          </>
        )}
      </g>
    </g>
  );
}

const middle = (size) => [W / 2 - (100 * U[0] + 50 * V[0]) * size, -(100 * U[1] + 50 * V[1]) * size];

/** What it will cost: a stack of notes. The green one is today's price. */
export function NoteStack({ notes, each, symbol, label }) {
  const whole = Math.floor(notes + 1e-9);
  const rest = notes - whole;
  const count = whole + (rest > 0.02 ? 1 : 0);
  const thick = Math.min(18, 210 / Math.max(1, count));
  const [x, lift] = middle(1);
  const base = H - 116 + lift - thick;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      <ellipse cx={W / 2} cy={H - 96} rx="262" ry="92" fill="#1d3a2e" />
      {Array.from({ length: count }, (_, i) => (
        <Note key={i} x={x} y={base - i * thick} thick={thick} color={i === 0 && each === 1 ? NOTE : MORE} part={i === whole ? rest : 1} symbol={i >= count - 2 ? symbol : null} />
      ))}
    </svg>
  );
}

/** What it will buy: the note shrinks inside the outline of what it was. */
export function NoteShrink({ share, symbol, label }) {
  const big = 1.28;
  const size = big * Math.sqrt(Math.max(0.0004, share));
  const [x0, lift0] = middle(big);
  const [x, lift] = middle(size);
  const cy = H / 2 + 6;
  const p = (a, b) => [x0 + a * big * U[0] + b * big * V[0], cy + lift0 + a * big * U[1] + b * big * V[1]];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      <ellipse cx={W / 2} cy={cy + 14} rx="306" ry="142" fill="#1d3a2e" />
      <polygon points={at([p(0, 0), p(200, 0), p(200, 100), p(0, 100)])} fill="#eef1ec" fillOpacity="0.05" stroke="#eef1ec" strokeOpacity="0.55" strokeWidth="2.5" strokeDasharray="9 8" />
      <Note x={x} y={cy + lift - 12} size={size} thick={Math.max(4, 12 * size)} color={NOTE} symbol={symbol} />
    </svg>
  );
}
