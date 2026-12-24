import Block from "@/components/plan/Block";

const COLS = 6;
const DAYS = 30;
const HALF = 50; // half a cell's width
const W = 640;
const PAID = "#e9ad2c";
const WORKED = "#1f5c46";
const LOW = 8;
const HIGH = 34;

/**
 * A month as 30 blocks. Gold ones stand up: your money pays for those days.
 * `days` may end part way through one.
 */
export default function FreeDays({ days, label }) {
  const rows = DAYS / COLS;
  const cells = Array.from({ length: DAYS }, (_, i) => ({ i, col: i % COLS, row: Math.floor(i / COLS) }));
  return (
    <svg viewBox={`0 0 ${W} 356`} role="img" aria-label={label} className="block w-full overflow-visible">
      {/* Furthest back first, so nearer blocks are drawn over them. */}
      {cells
        .sort((a, b) => a.col + a.row - (b.col + b.row))
        .map(({ i, col, row }) => {
          const x = W / 2 + (col - row) * HALF - ((COLS - rows) * HALF) / 2;
          const y = 66 + ((col + row) * HALF) / 2;
          const part = Math.max(0, Math.min(1, days - i));
          return (
            <g key={i}>
              <Block x={x} y={y} half={HALF * 0.88} height={LOW} color={WORKED} light={0.12} />
              {part > 0.02 && <Block x={x} y={y - LOW} half={HALF * 0.88 * Math.sqrt(part)} height={HIGH - LOW} color={PAID} />}
            </g>
          );
        })}
    </svg>
  );
}
