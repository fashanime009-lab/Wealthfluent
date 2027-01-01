import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/lumpsumPoints.json";
import { growLump } from "@/services/calculators/lumpsum";

const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

/**
 * A tree rendered in Blender (lumpsum_scene.py in the design folder). One
 * coin is planted and never added to, and every coin on the tree is a tenth
 * of it in growth.
 */
export default function TreeScene({ amount, fmt }) {
  const { years, rate, coins } = points;
  const { value } = growLump({ amount, rate, years });
  // The coins are baked in, so they must still be what the maths gives.
  if (Math.floor((value / amount - 1) * 10) !== coins) return null;
  const label = (point, text, figure) => (
    <div className={chip} style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }}>
      <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>{text}</p>
      <p className={`font-mono-tech text-[13px] font-semibold leading-5 tabular-nums ${ink}`}>{figure}</p>
    </div>
  );
  return (
    <div className="hidden lg:block">
      <div className="relative -mt-4">
        <Animated3D
          name="lumpsum-tree"
          label={`3D view of an example: one coin is planted and a tree grows from it. After ${years} years it carries ${coins} coins of growth, each a tenth of the one planted.`}
          fade="radial-gradient(58% 60% at 50% 50%, #000 78%, transparent 100%)"
        />
        {label([0.83, 0.24], `After ${years} years`, fmt(value))}
        {label([0.305, 0.845], "Planted once", fmt(amount))}
      </div>
      <p className={`relative mt-1 text-center text-[12.5px] leading-5 ${muted}`}>
        An example at {rate}% a year. Nothing more is added: each of the {coins} coins on the tree is {fmt(amount / 10)} of growth.
      </p>
    </div>
  );
}
