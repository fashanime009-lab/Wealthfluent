import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import { defaultFor } from "@/data/calculatorDefaults";
import points from "@/data/homePoints.json";
import { homeLimit } from "@/services/calculators/homeAffordability";

const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

const FIELDS = ["downPayment", "monthlyIncome", "monthlyExpenses", "existingEMI", "loanTenure", "interestRate"];

/**
 * Two homes and the same four balloons, rendered in Blender (home_scene.py in
 * the design folder). A balloon is a tenth of income. The home whose loan
 * takes 40% floats; the one that needs 60% has two strings with nothing on
 * them, and stays on the ground.
 */
export default function BalloonScene({ currency, fmt }) {
  const { have, needs } = points;
  const example = Object.fromEntries(FIELDS.map((f) => [f, defaultFor("homeAffordability", f, currency)]));
  const [light, heavy] = [homeLimit(example, have * 10), homeLimit(example, needs * 10)];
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
          name="home-balloons"
          label={`3D view of an example: two homes with ${have} balloons each, one for every tenth of income. The home that needs ${have} floats. The dearer one needs ${needs} and stays on the ground.`}
          fade="radial-gradient(58% 60% at 50% 50%, #000 78%, transparent 100%)"
        />
        {label([0.12, 0.47], "Floats", fmt(light.price))}
        {label([0.875, 0.52], `Needs ${needs} balloons`, fmt(heavy.price))}
      </div>
      <p className={`relative mt-1 text-center text-[12.5px] leading-5 ${muted}`}>
        Each balloon is a tenth of your income. {have} of them, {have * 10}%, is the most that should go to loans. An example earning {fmt(example.monthlyIncome)} a month.
      </p>
    </div>
  );
}
