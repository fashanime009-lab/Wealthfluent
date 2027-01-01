import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/inflationPoints.json";
import { buysIn } from "@/services/calculators/inflation";

const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

/**
 * A shopping basket rendered in Blender (inflation_scene.py in the design
 * folder). The same money fills it with 20 things today and buys 3 of them
 * after 30 years of prices rising 6%.
 */
export default function BasketScene({ amount, fmt }) {
  const { rate, years, items, left } = points;
  // The things are baked in, so they must still be what the maths gives.
  if (Math.floor(buysIn({ amount: items, rate, years })) !== left) return null;
  return (
    <div className="hidden lg:block">
      <div className="relative -mt-6">
        <Animated3D
          name="inflation-basket"
          label={`3D view of an example: ${fmt(amount)} fills a shopping basket with ${items} things today. They go back to the shelf as prices rise, and after ${years} years only ${left} are left.`}
          fade="radial-gradient(60% 62% at 50% 50%, #000 80%, transparent 100%)"
        />
        <div className={chip} style={{ left: "45%", top: "20%" }}>
          <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>The same {fmt(amount)}</p>
          <p className={`font-mono-tech text-[13px] font-semibold leading-5 tabular-nums ${ink}`}>{items} things → {left}</p>
        </div>
      </div>
      <p className={`relative -mt-8 text-center text-[12.5px] leading-5 ${muted}`}>
        An example with prices rising {rate}% a year. The money never changes, but it buys {items} things today and {left} in {years} years.
      </p>
    </div>
  );
}
