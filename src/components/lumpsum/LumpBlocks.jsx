import Block from "@/components/plan/Block";
import { GROWTH, PUT_IN } from "@/components/sip/colors";

const W = 640;
const H = 372;

/**
 * Money as a pile of equal blocks. The first is the amount put in; the gold
 * ones are what growth has added.
 *
 * blocks  how many to show now; may end part way through one
 * most    the most this pile will ever hold, which sets the size of the floor
 * mine    how much of the pile is the visitor's own money, in blocks
 */
export default function LumpBlocks({ blocks, most, mine, label }) {
  const side = most <= 18 ? 3 : most <= 48 ? 4 : 5;
  const half = 215 / side;
  const tall = half * 0.62;
  const x = (col, row) => W / 2 + (col - row) * half;
  const y = (col, row) => 142 + ((col + row) * half) / 2;
  const floor = Array.from({ length: side * side }, (_, i) => ({ col: i % side, row: Math.floor(i / side) })).sort((a, b) => a.col + a.row - b.col - b.row);
  const pile = Array.from({ length: Math.ceil(blocks - 1e-9) }, (_, i) => {
    const layer = Math.floor(i / (side * side));
    const on = i % (side * side);
    // Filled from the front corner, so the visitor's own block is never hidden.
    return { i, layer, col: side - 1 - (on % side), row: side - 1 - Math.floor(on / side), part: Math.min(1, blocks - i) };
  }).sort((a, b) => a.layer - b.layer || a.col + a.row - b.col - b.row);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      {floor.map(({ col, row }) => (
        <Block key={`${col}-${row}`} x={x(col, row)} y={y(col, row)} half={half * 0.9} height={5} color="#1d3a2e" light={0.14} />
      ))}
      {pile.map((b) => {
        const share = Math.max(0, Math.min(1, (mine - b.i) / b.part));
        const base = y(b.col, b.row) - 5 - b.layer * tall;
        const width = half * 0.88 * Math.sqrt(b.part);
        return (
          <g key={b.i}>
            {share > 0 && <Block x={x(b.col, b.row)} y={base} half={width} height={tall * share} color={PUT_IN} />}
            {share < 1 && <Block x={x(b.col, b.row)} y={base - tall * share} half={width} height={tall * (1 - share)} color={GROWTH} />}
          </g>
        );
      })}
    </svg>
  );
}
