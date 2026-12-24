import { planColor, shade } from "@/components/plan/colors";

const W = 640;
const H = 340;
const BASE = 284; // where the towers stand
const TALL = 214; // height of the tallest tower

// A round number of money for one block, so the tallest tower has 8 to 20.
function blockSize(most) {
  const rough = most / 14;
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].find((m) => m * power >= rough) * power;
}

const points = (...list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

function Block({ x, y, half, height, color, light = 0.38 }) {
  const deep = half / 2;
  return (
    <g>
      <polygon points={points([x - half, y - height], [x, y + deep - height], [x, y + deep], [x - half, y])} fill={color} />
      <polygon points={points([x + half, y - height], [x, y + deep - height], [x, y + deep], [x + half, y])} fill={shade(color, -0.34)} />
      <polygon
        points={points([x, y - deep - height], [x + half, y - height], [x, y + deep - height], [x - half, y - height])}
        fill={shade(color, light)}
      />
    </g>
  );
}

/**
 * Every debt as a 3D tower of blocks, drawn from the numbers in the plan.
 *
 * debts     the debts being paid, each with its starting balance
 * balances  { [id]: what's owed at the moment shown }
 * target    id of the debt the extra money is going to
 */
export default function DebtTowers({ debts, balances, target, fmt, label }) {
  const most = Math.max(...debts.map((d) => Math.max(d.balance, balances[d.id] ?? 0)), 1);
  const unit = blockSize(most);
  const scale = TALL / most;
  const slot = W / debts.length;
  const half = Math.min(52, slot * 0.33);
  const deep = half / 2;

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
        <defs>
          <radialGradient id="debt-tower-shadow">
            <stop offset="0" stopColor="#000" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        {debts.map((d, i) => {
          const x = slot * (i + 0.5);
          const owed = balances[d.id] ?? 0;
          const color = planColor(d);
          const start = d.balance * scale;
          const size = unit * scale;
          const blocks = Math.ceil(owed / unit - 1e-9);
          const plate = half * 1.36;
          const height = owed * scale;
          return (
            <g key={d.id}>
              <ellipse cx={x + half * 0.5} cy={BASE + deep * 0.9} rx={half * 2} ry={deep * 1.9} fill="url(#debt-tower-shadow)" />
              <Block x={x} y={BASE + 9} half={plate} height={9} color={owed > 0 ? "#1d3a2e" : "#1f8f63"} light={0.14} />
              {/* What the debt was at the start */}
              <g fill="none" stroke="#eef1ec" strokeOpacity="0.28" strokeDasharray="4 5" strokeWidth="1.5">
                <polygon points={points([x, BASE - deep - start], [x + half, BASE - start], [x, BASE + deep - start], [x - half, BASE - start])} />
                <path d={`M${x - half} ${BASE - start}V${BASE}M${x + half} ${BASE - start}V${BASE}M${x} ${BASE + deep - start}V${BASE + deep}`} />
              </g>
              {Array.from({ length: blocks }, (_, b) => {
                const full = Math.min(1, owed / unit - b) * size;
                const last = b === blocks - 1;
                return <Block key={b} x={x} y={BASE - b * size} half={half} height={last ? full : Math.max(1, full - 1.6)} color={color} />;
              })}
              {owed <= 0 && (
                <g>
                  <circle cx={x} cy={BASE - 26} r="19" fill="#34d399" />
                  <path d={`M${x - 8} ${BASE - 26}l6 6 11 -12`} fill="none" stroke="#0b1210" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
              {target === d.id && owed > 0 && (
                <path d={`M${x - 10} ${BASE - height - deep - 24}h20l-10 13z`} fill="#f2c14e" />
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="text-center text-[12px] leading-5 text-[#eef1ec]/55">
        One block is {fmt(unit)}. The dotted outline is what you owe today{target ? ", and the arrow is where your extra money goes" : ""}.
      </figcaption>
    </figure>
  );
}
