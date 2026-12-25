import Block from "@/components/plan/Block";
import { shade } from "@/components/plan/colors";
import { KINDS, monthly } from "@/services/tools/budgetPlan";
import { KIND, UNUSED } from "./kinds";

const W = 640;
const H = 340;
const FLOOR = 292;
const TALL = 218;

// The ring that marks a target. Its back half is drawn behind the tower and
// its front half over it, so it sits around the tower.
function Ring({ x, y, half, part }) {
  const sides = `${x - half},${y} ${x},${y + (part === "back" ? -half / 2 : half / 2)} ${x + half},${y}`;
  return <polyline points={sides} fill="none" stroke="#eef1ec" strokeWidth="3" strokeLinejoin="round" strokeDasharray={part === "back" ? "5 6" : undefined} opacity={part === "back" ? 0.5 : 0.95} />;
}

/**
 * The month's pay as towers. Every slab is one item from the visitor's list,
 * and the ring is the rule's target. Heights are shares of take-home pay.
 */
export default function BudgetTowers({ plan, sums, rule, picked, onPick }) {
  const extra = sums.left > plan.pay * 0.002;
  const columns = extra ? [...KINDS, "left"] : KINDS;
  const gap = W / columns.length;
  const half = extra ? 54 : 66;
  const top = Math.max(60, rule.need, ...KINDS.map((k) => sums.shares[k]), (sums.left / plan.pay) * 100);
  const h = (amount) => ((amount / plan.pay) * 100 * TALL) / top;
  const label = `${KINDS.map((k) => `${KIND[k].name} ${Math.round(sums.shares[k])}% of pay, target ${rule[k]}%`).join(". ")}.${extra ? ` ${Math.round((sums.left / plan.pay) * 100)}% has no job yet.` : ""}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      {columns.map((kind, c) => {
        const x = gap * (c + 0.5);
        const base = FLOOR - 6;
        const target = kind === "left" ? null : base - (rule[kind] * TALL) / top;
        const slabs = kind === "left" ? [{ id: "left", tall: h(sums.left), color: UNUSED }] : [];
        if (kind !== "left") {
          plan.items
            .filter((i) => i.kind === kind && i.amount > 0)
            .sort((a, b) => monthly(b) - monthly(a))
            .forEach((i, n) => slabs.push({ id: i.id, tall: h(monthly(i)), color: shade(KIND[kind].color, n % 2 ? -0.2 : 0) }));
        }
        const starts = slabs.map((_, n) => slabs.slice(0, n).reduce((sum, s) => sum + s.tall, 0));
        return (
          <g key={kind}>
            <Block x={x} y={FLOOR} half={half * 1.18} height={6} color="#1d3a2e" light={0.14} />
            {target !== null && <Ring x={x} y={target} half={half * 1.14} part="back" />}
            {slabs.map((s, n) => (
              <g key={s.id} onClick={() => onPick(s.id === picked ? null : s.id)} className="cursor-pointer" opacity={picked && picked !== s.id ? 0.45 : 1}>
                <Block x={x} y={base - starts[n]} half={half} height={Math.max(0.5, s.tall - (s.tall > 6 ? 1.5 : 0))} color={s.color} />
              </g>
            ))}
            {target !== null && <Ring x={x} y={target} half={half * 1.14} part="front" />}
          </g>
        );
      })}
    </svg>
  );
}
