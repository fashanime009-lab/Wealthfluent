import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/emiPoints.json";
import { repay } from "@/services/calculators/loan";

const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

/**
 * A ball and chain rendered in Blender (emi_scene.py in the design folder).
 * Its volume is what's still owed: 70% of the loan after 10 of 20 years.
 */
export default function BallScene({ loan, fmt }) {
  const { years, rate, halfway } = points;
  const left = repay({ loan, rate, years }).rows[119].balance;
  // The sizes are baked in, so they must still be what the maths gives.
  if (Math.abs(left / loan - halfway) > 0.002) return null;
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
          name="emi-ball"
          label={`3D view of an example: someone drags a loan along a ${years}-year road as a ball on a chain. After 10 years the ball is still ${Math.round(halfway * 100)}% of its first size. At the end the chain falls off.`}
          fade="radial-gradient(60% 62% at 50% 50%, #000 82%, transparent 100%)"
        />
        {label(points.year0, "You borrow", fmt(loan))}
        {label(points.year10, "Owed after 10 years", fmt(left))}
      </div>
      <p className={`relative -mt-14 text-center text-[12.5px] leading-5 ${muted}`}>
        An example at {rate}% over {years} years. Halfway through, <strong className={ink}>{Math.round(halfway * 100)}%</strong> of the loan is still there, because the early payments are mostly interest.
      </p>
    </div>
  );
}
