import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/sipPoints.json";
import { growSip, sipYears } from "@/services/calculators/sip";

const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

/**
 * A snowball rendered in Blender (sip_scene.py in the design folder). Its
 * volume is what the SIP is worth each year. The green core is the money paid
 * in and the snow around it is growth.
 */
export default function SnowballScene({ monthly, fmt }) {
  const { years, rate } = points;
  const { rows, invested, value } = growSip({ monthly, rate, years });
  // The sizes are baked in, so they must still be what the maths gives.
  if (Math.abs(value / invested - points.times) > 0.002) return null;
  const after = (year) => fmt(sipYears(rows)[year - 1].value);
  const label = (point, text, amount) => (
    <div className={chip} style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }}>
      <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>{text}</p>
      <p className={`font-mono-tech text-[13px] font-semibold leading-5 tabular-nums ${ink}`}>{amount}</p>
    </div>
  );
  return (
    <div className="hidden lg:block">
      <div className="relative -mt-8">
        <Animated3D
          name="sip-snowball"
          label={`3D view of an example: a snowball grows as it rolls down a hill for ${years} years. Cut open, its green core is the ${fmt(invested)} paid in and the rest is growth.`}
          fade="radial-gradient(60% 62% at 50% 50%, #000 80%, transparent 100%)"
        />
        {label([points.year5[0] - 0.055, points.year5[1] - 0.01], "Year 5", after(5))}
        {label([points.year10[0] - 0.005, points.year10[1] - 0.02], "Year 10", after(10))}
        {label([points.end[0] + 0.1, points.end[1]], `Year ${years}`, fmt(value))}
      </div>
      <p className={`relative -mt-8 text-center text-[12.5px] leading-5 ${muted}`}>
        An example: {fmt(monthly)} a month at {rate}%. The green core is the {fmt(invested)} you pay in, and the snow is growth.
      </p>
    </div>
  );
}
