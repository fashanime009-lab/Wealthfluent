import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/stepUpPoints.json";
import { growStepUp } from "@/services/calculators/stepUp";

const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

/**
 * Two plants rendered in Blender (stepup_scene.py in the design folder). The
 * water in each jar is what was paid in and each plant is as tall as what it
 * became, all on one scale: a flat SIP and one raised every year.
 */
export default function PlantScene({ monthly, fmt }) {
  const { rate, years, step } = points;
  const plan = growStepUp({ monthly, raise: { by: "percent", value: step }, rate, years });
  // The heights are baked in, so they must still be what the maths gives.
  if (Math.abs(plan.value / plan.flat.value - points.ratio) > 0.002) return null;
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
          name="step-up-plants"
          label={`3D view of an example: two plants after ${years} years. The one watered a little more each year has grown ${points.ratio.toFixed(1)} times as tall as the one given the same every year.`}
          fade="radial-gradient(58% 60% at 50% 50%, #000 78%, transparent 100%)"
        />
        {label(points.flat, "Same every year", fmt(plan.flat.value))}
        {label(points.raised, `Raised ${step}% a year`, fmt(plan.value))}
        {label(points.flatJar, "Paid in", fmt(plan.flat.invested))}
        {label(points.raisedJar, "Paid in", fmt(plan.invested))}
      </div>
      <p className={`relative mt-1 text-center text-[12.5px] leading-5 ${muted}`}>
        An example: both start at {fmt(monthly)} a month, at {rate}% for {years} years. Water is what you pay, height is what it becomes.
      </p>
    </div>
  );
}
