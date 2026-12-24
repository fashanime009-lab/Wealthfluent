import { planColor, shade } from "@/components/plan/colors";

const W = 640;
const H = 316;
const BASE = 272; // where the jars stand
const TALL = 190; // inside height of a jar
const COINS = 10; // coins that fill a jar, whatever its goal costs

function Coin({ x, y, rx, ry, height, color, id }) {
  return (
    <g>
      <path d={`M${x - rx} ${y - height}V${y}A${rx} ${ry} 0 0 0 ${x + rx} ${y}V${y - height}Z`} fill={`url(#${id})`} />
      <ellipse cx={x} cy={y - height} rx={rx} ry={ry} fill={shade(color, 0.36)} />
      <ellipse cx={x} cy={y - height} rx={rx * 0.72} ry={ry * 0.68} fill="none" stroke={shade(color, 0.1)} strokeWidth="1.5" />
    </g>
  );
}

/**
 * One glass jar per goal, filling with coins as the money goes in. Every jar
 * is the same size: ten coins is the whole goal, so a small goal and a large
 * one can be read side by side.
 *
 * goals  [{ id, color, filled: 0 to 1, ready }]
 */
export default function GoalJars({ goals, label }) {
  const slot = W / goals.length;
  const rx = Math.min(52, slot * 0.33);
  const ry = rx * 0.3;
  const glass = rx + 7;
  const glassY = glass * 0.3;
  const top = BASE - TALL - 14;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full overflow-visible">
      <defs>
        <radialGradient id="goal-jar-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.5" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="goal-jar-glass">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.22" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0.03" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.16" />
        </linearGradient>
        {goals.map((g) => {
          const color = planColor(g);
          return (
            <linearGradient key={g.id} id={`goal-coin-${g.color}`}>
              <stop offset="0" stopColor={shade(color, -0.3)} />
              <stop offset="0.3" stopColor={shade(color, 0.12)} />
              <stop offset="0.6" stopColor={color} />
              <stop offset="1" stopColor={shade(color, -0.42)} />
            </linearGradient>
          );
        })}
      </defs>
      {goals.map((g, i) => {
        const x = slot * (i + 0.5);
        const size = TALL / COINS;
        const coins = g.filled * COINS;
        const count = Math.ceil(coins - 1e-6);
        return (
          <g key={g.id}>
            <ellipse cx={x + glass * 0.35} cy={BASE + glassY + 8} rx={glass * 1.75} ry={glassY * 2.1} fill="url(#goal-jar-shadow)" />
            {/* Stand */}
            <path d={`M${x - glass * 1.18} ${BASE + 6}v7a${glass * 1.18} ${glassY * 1.18} 0 0 0 ${glass * 2.36} 0v-7Z`} fill={g.ready ? "#156b4a" : "#14291f"} />
            <ellipse cx={x} cy={BASE + 6} rx={glass * 1.18} ry={glassY * 1.18} fill={g.ready ? "#1f8f63" : "#294738"} />
            {/* Back of the rim, then the coins, then the glass over them */}
            <path d={`M${x - glass} ${top}a${glass} ${glassY} 0 0 1 ${glass * 2} 0`} fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="2" />
            {Array.from({ length: count }, (_, c) => (
              <Coin
                key={c}
                id={`goal-coin-${g.color}`}
                x={x}
                y={BASE - c * size}
                rx={rx}
                ry={ry}
                height={Math.max(1, Math.min(1, coins - c) * size - 2.2)}
                color={planColor(g)}
              />
            ))}
            <path
              d={`M${x - glass} ${top}V${BASE}a${glass} ${glassY} 0 0 0 ${glass * 2} 0V${top}a${glass} ${glassY} 0 0 1 ${-glass * 2} 0Z`}
              fill="url(#goal-jar-glass)"
              stroke="#fff"
              strokeOpacity="0.34"
              strokeWidth="1.5"
            />
            <path d={`M${x - glass * 0.72} ${top + glassY + 14}V${BASE - 14}`} stroke="#fff" strokeOpacity="0.28" strokeWidth={Math.max(2, glass * 0.09)} strokeLinecap="round" />
            {g.ready && (
              <g>
                {/* Lid, and a tick on the front */}
                <path d={`M${x - glass - 3} ${top - 13}v13a${glass + 3} ${glassY + 1} 0 0 0 ${glass * 2 + 6} 0v-13Z`} fill="#d9a62e" />
                <ellipse cx={x} cy={top - 13} rx={glass + 3} ry={glassY + 1} fill="#f2c14e" />
                <circle cx={x} cy={BASE - TALL * 0.42} r={Math.min(20, rx * 0.5)} fill="#34d399" stroke="#0b1210" strokeOpacity="0.35" strokeWidth="2" />
                <path
                  d={`M${x} ${BASE - TALL * 0.42}m${-rx * 0.19} 0l${rx * 0.14} ${rx * 0.14}l${rx * 0.26} ${-rx * 0.28}`}
                  fill="none"
                  stroke="#0b1210"
                  strokeWidth={Math.max(2, rx * 0.08)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
