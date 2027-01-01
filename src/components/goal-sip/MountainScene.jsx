import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/goalSipPoints.json";
import { neededFor, priceIn } from "@/services/calculators/goalSip";

const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

/**
 * A mountain rendered in Blender (goalsip_scene.py in the design folder).
 * Height is money: the climber is the savings and the flag is the goal's
 * price, which climbs too. They meet at the top, on the day it's needed.
 */
export default function MountainScene({ price, fmt }) {
  const { years, rate, rise } = points;
  const goal = { price, years, rate, inflation: rise, saved: 0, step: 0 };
  const final = priceIn(goal, years * 12);
  // The climb is baked in, so it must still be what the maths gives.
  if (Math.abs(final / price - points.times) > 0.002) return null;
  const label = (point, text, value, side = "") => (
    <div className={`${chip} ${side}`} style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }}>
      <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>{text}</p>
      <p className={`font-mono-tech text-[13px] font-semibold leading-5 tabular-nums ${ink}`}>{value}</p>
    </div>
  );
  return (
    <div className="hidden lg:block">
      <div className="relative -mt-4">
        <Animated3D
          name="goal-sip-mountain"
          label={`3D view of an example: a climber goes up a mountain after a flag that keeps moving higher, as the goal's price rises. They meet at the top after ${years} years.`}
          fade="radial-gradient(58% 60% at 50% 50%, #000 78%, transparent 100%)"
        />
        {label([0.735, 0.2], `Price in ${years} years`, fmt(final))}
        {label([points.today[0] + 0.02, points.today[1]], "Price today", fmt(price))}
        {label([0.24, 0.965], "You invest", `${fmt(neededFor(goal))} a month`)}
      </div>
      <p className={`relative mt-1 text-center text-[12.5px] leading-5 ${muted}`}>
        An example: money grows {rate}% a year while the price rises {rise}%. The flag is the price, so it keeps climbing.
      </p>
    </div>
  );
}
