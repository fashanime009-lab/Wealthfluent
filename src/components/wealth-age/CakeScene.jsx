import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/wealthAgePoints.json";
import { calculateWealthAge } from "@/services/calculators/wealthAge";

const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

// Someone who saves 30% of what they earn and has a little put away. The ages
// are the same in every currency, so they can be part of the render.
const SAVES = 30;
const result = calculateWealthAge({ age: points.age, monthlyIncome: 100, monthlySavings: SAVES, investments: 100, debt: 0, monthlyExpenses: 70 });

/**
 * A birthday cake rendered in Blender (wealthage_scene.py in the design
 * folder): 25 candles, 5 go out, and the sign turns from 25 to 20.
 */
export default function CakeScene() {
  // If the scoring ever changes, the render is out of date: show nothing.
  if (result.wealthAge !== points.money) return null;
  const label = (point, text, value) => (
    <div className={chip} style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }}>
      <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>{text}</p>
      <p className={`font-mono-tech text-[13px] font-semibold leading-5 tabular-nums ${ink}`}>{value}</p>
    </div>
  );
  return (
    <div className="hidden lg:block">
      <div className="relative -mt-4">
        <Animated3D
          name="wealth-age-cake"
          label={`3D view of an example: a birthday cake with ${points.age} candles. ${points.out} go out, leaving a wealth age of ${points.money}.`}
          fade="radial-gradient(56% 58% at 50% 50%, #000 74%, transparent 100%)"
        />
        {label([points.sign[0], points.sign[1] + 0.005], "Their money's age", `${points.money} years`)}
        {label([0.83, 0.37], "Candles out", `${points.out} years gained`)}
      </div>
      <p className={`relative mt-1 text-center text-[12.5px] leading-5 ${muted}`}>
        An example: aged <strong className={ink}>{points.age}</strong> and saving <strong className={ink}>{SAVES}%</strong> of their income.
      </p>
    </div>
  );
}
