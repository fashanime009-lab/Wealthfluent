import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/netWorthPoints.json";
import { exampleBook, scaledTo, totalsOf } from "@/services/tools/netWorthBook";
import { formatCurrency } from "@/utils/currency";

const FADE = "radial-gradient(56% 60% at 50% 50%, #000 76%, transparent 100%)";
const chip =
  "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";

/**
 * The page's example, rendered in Blender (networth_scene.py in the design
 * folder): 25 coins fill the home loan, and a home and 6 coins are left. The
 * amounts are HTML on top, so they follow the visitor's currency.
 */
export default function WorthScene({ currency }) {
  const scaled = scaledTo(currency);
  const fmt = (v) => formatCurrency(v, currency);
  const { items } = exampleBook(scaled);
  const { owe, net } = totalsOf(items);
  const home = items.find((i) => i.name === "Home").amount;
  const label = (point, text, value) => (
    <div className={chip} style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }}>
      <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>{text}</p>
      <p className={`font-mono-tech text-[13px] font-semibold leading-5 tabular-nums ${ink}`}>{value}</p>
    </div>
  );
  return (
    <div className="mx-auto w-full max-w-[520px] lg:max-w-none">
      <div className="relative mt-3 lg:-mt-4">
        {/* Phones get the last frame as a picture: far lighter than the video. */}
        <img
          src="/3d/net-worth-ground-poster.webp"
          alt=""
          width="1000"
          height="840"
          loading="lazy"
          className="block h-auto w-full lg:hidden"
          style={{ maskImage: FADE, WebkitMaskImage: FADE }}
        />
        <Animated3D
          name="net-worth-ground"
          label={`3D view of the example. ${points.owe} coins drop into a hole in the ground, the home loan, and fill it. A home and ${points.left} coins are left.`}
          fade={FADE}
        />
        {label(points.home, "Home", fmt(home))}
        {label(points.coins, "Coins left", fmt(net - home))}
        {label(points.loan, "Home loan, filled", fmt(owe))}
      </div>
      <p className={`relative mt-3 text-center text-[12.5px] leading-5 ${muted}`}>
        The example below. Each coin is {fmt(scaled(points.unit))}. It takes {points.owe} to fill the loan,
{" "}
        and what&apos;s left is the net worth: <strong className={ink}>{fmt(net)}</strong>.
      </p>
    </div>
  );
}
