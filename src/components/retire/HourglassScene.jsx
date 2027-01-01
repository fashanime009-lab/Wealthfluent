import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/retirePoints.json";
import { planRetirement } from "@/services/calculators/retire";

const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

/**
 * An hourglass rendered in Blender (retire_scene.py in the design folder).
 * The sand on top is the pot and the sand below is what has been spent, in
 * today's money. It fills until 60 and is empty at 72.
 */
export default function HourglassScene({ monthly, fmt }) {
  const { age, retireAge, lastAge, rate, rateAfter, rise, emptyAt } = points;
  // The render's spending for its saving: 50,000 for 15,000. Each currency's own
  // defaults are rounded a little differently, which moves the age it ends.
  const spending = (monthly * 10) / 3;
  const plan = planRetirement({ age, retireAge, lastAge, saved: 0, monthly, spending, rate, rateAfter, inflation: rise });
  // The ages are baked in, so they must still be what the maths gives.
  if (plan.lasts || Math.floor(plan.lastsUntil) !== emptyAt) return null;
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
          name="retirement-hourglass"
          label={`3D view of an example: an hourglass fills with savings until age ${retireAge}, then drains as they're spent. It's empty at ${emptyAt}.`}
          fade="radial-gradient(58% 60% at 50% 50%, #000 78%, transparent 100%)"
        />
        {label([0.775, 0.36], `Saved by ${retireAge}`, fmt(plan.corpusToday))}
        {label([0.795, 0.5], "All spent by", `age ${emptyAt}`)}
      </div>
      <p className={`relative mt-1 text-center text-[12.5px] leading-5 ${muted}`}>
        An example: invest {fmt(monthly)} a month from {age} to {retireAge}, then spend {fmt(spending)} a month. The sand is in today&apos;s money, with {rate}% returns, then {rateAfter}%, and prices up {rise}% a year.
      </p>
    </div>
  );
}
