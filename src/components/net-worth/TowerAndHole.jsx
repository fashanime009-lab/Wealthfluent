import Block from "@/components/plan/Block";
import { shade } from "@/components/plan/colors";
import { DAYS, OWE, SLOW, WEEKS } from "./colors";

const W = 640;
const H = 474;
const ROOM = 300; // for the tower and the hole together
const TOP = 62;
const HALF = 86;
const DEEP = HALF / 2;
const [LEFT, RIGHT] = [196, 444];

const at = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const diamond = (x, y) => at([[x, y - DEEP], [x + HALF, y], [x, y + DEEP], [x - HALF, y]]);

/**
 * What's owned as a tower, what's owed as a hole in the ground, on one scale.
 * As `paid` goes from 0 to 1 the tower fills the hole, cash first, and what
 * is left standing is the net worth.
 */
export default function TowerAndHole({ totals, paid, towerLabel, holeLabel, label }) {
  const { days, weeks, slow, own, owe } = totals;
  const scale = ROOM / Math.max(1, own + owe);
  const ground = TOP + own * scale;
  const bottom = ground + owe * scale;
  const earth = owe * scale + 12;

  let toMove = Math.min(own, owe) * paid;
  // Cash is used first, so it sits on top.
  const parts = [
    { key: "days", amount: days, color: DAYS },
    { key: "weeks", amount: weeks, color: WEEKS },
    { key: "slow", amount: slow, color: SLOW },
  ].map((p) => {
    const moved = Math.min(p.amount, toMove);
    toMove -= moved;
    return { ...p, moved, left: p.amount - moved };
  });
  const stack = (list, x, from) => {
    let y = from;
    return list
      .filter((p) => p.size * scale > 0.3)
      .map((p) => {
        const block = <Block key={p.key} x={x} y={y} half={HALF} height={p.size * scale} color={p.color} />;
        y -= p.size * scale;
        return block;
      });
  };
  const standing = parts.reduce((sum, p) => sum + p.left, 0) * scale;
  const text = { className: "font-mono-tech", fontSize: "21", fontWeight: "700", fill: "#eef1ec", stroke: "#0f201a", strokeWidth: "5", paintOrder: "stroke", textAnchor: "middle" };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      {/* The ground, cut away at the front so the hole can be seen into. */}
      <polygon points={at([[0, ground], [W / 2, ground + 84], [W / 2, ground + 84 + earth], [0, ground + earth]])} fill="#3a2f22" />
      <polygon points={at([[W, ground], [W / 2, ground + 84], [W / 2, ground + 84 + earth], [W, ground + earth]])} fill="#2c231a" />
      <polygon points={at([[0, ground], [W / 2, ground - 84], [W, ground], [W / 2, ground + 84]])} fill="#2b5443" />
      {owe > 0 && (
        <>
          {/* Its two far walls and its floor. */}
          <polygon points={at([[RIGHT - HALF, ground], [RIGHT, ground - DEEP], [RIGHT, bottom - DEEP], [RIGHT - HALF, bottom]])} fill={shade(OWE, -0.5)} />
          <polygon points={at([[RIGHT + HALF, ground], [RIGHT, ground - DEEP], [RIGHT, bottom - DEEP], [RIGHT + HALF, bottom]])} fill={shade(OWE, -0.32)} />
          <polygon points={diamond(RIGHT, bottom)} fill={shade(OWE, -0.68)} />
          {stack(parts.map((p) => ({ ...p, size: p.moved })), RIGHT, bottom)}
          <g fill="none" stroke={shade(OWE, 0.2)} strokeWidth="1.5" strokeOpacity="0.8">
            <polygon points={diamond(RIGHT, ground)} />
            <polyline points={at([[RIGHT - HALF, ground], [RIGHT - HALF, bottom], [RIGHT, bottom + DEEP], [RIGHT + HALF, bottom], [RIGHT + HALF, ground]])} />
            <line x1={RIGHT} x2={RIGHT} y1={ground + DEEP} y2={bottom + DEEP} />
          </g>
          <text {...text} x={RIGHT} y={ground - DEEP - 14}>{holeLabel}</text>
        </>
      )}
      {stack([...parts].reverse().map((p) => ({ ...p, size: p.left })), LEFT, ground)}
      <text {...text} x={LEFT} y={ground - standing - DEEP - 14}>{towerLabel}</text>
    </svg>
  );
}
