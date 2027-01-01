import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/firePoints.json";

const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

/**
 * A bridge from work to an island, rendered in Blender (fire_scene.py in the
 * design folder). Each of its 25 planks is a year of spending, which is the
 * 4% rule the page opens with.
 */
export default function BridgeScene({ monthlyExpenses, fmt }) {
  const { planks } = points;
  const year = monthlyExpenses * 12;
  const label = (point, text, value) => (
    <div className={chip} style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }}>
      <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>{text}</p>
      <p className={`font-mono-tech text-[13px] font-semibold leading-5 tabular-nums ${ink}`}>{value}</p>
    </div>
  );
  return (
    <div className="hidden lg:block">
      <div className="relative -mt-12">
        <Animated3D
          name="fire-bridge"
          label={`3D view of an example: a bridge of ${planks} planks from an office to an island. Each plank is a year of spending. When the last one is down, someone walks across and lies in a hammock.`}
          fade="radial-gradient(60% 62% at 50% 50%, #000 82%, transparent 100%)"
        />
        {label([0.505, 0.455], "Each plank", "1 year")}
        {label([points.island[0], points.island[1] - 0.01], `All ${planks}`, fmt(year * planks))}
      </div>
      <p className={`relative -mt-12 text-center text-[12.5px] leading-5 ${muted}`}>
        An example: spending {fmt(monthlyExpenses)} a month is {fmt(year)} a year. Each plank is one year of it, and {planks} is the 4% rule.
      </p>
    </div>
  );
}
