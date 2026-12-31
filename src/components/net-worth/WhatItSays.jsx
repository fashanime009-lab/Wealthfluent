import { Link } from "react-router-dom";
import { card, green, ink, muted } from "@/components/plan/styles";
import { totalsOf, withoutHome } from "@/services/tools/netWorthBook";
import { calculateGlobalWealthPercentile } from "@/services/calculators/globalWealthPercentile";

const pct = (v) => `${v > 0 && v < 1 ? "under 1" : Math.round(v)}%`;

/** The few things worth noticing in the list, in plain words. */
export default function WhatItSays({ items, currency, fmt }) {
  const { days, own, owe, net } = totalsOf(items);
  const signed = (v) => `${v < 0 ? "−" : ""}${fmt(Math.abs(v))}`;
  const biggest = items.filter((i) => i.group !== "owe" && i.amount > 0).sort((a, b) => b.amount - a.amount)[0];
  const share = biggest ? (biggest.amount / own) * 100 : 0;
  const noHome = withoutHome(items);
  const { percentile } = calculateGlobalWealthPercentile({ netWorth: net, currencyCode: currency });
  const says = [
    own > 0 && { key: "cash", big: fmt(days), text: `is what you could turn into cash within days. That's ${pct((days / own) * 100)} of what you own.`, link: ["/emergency-fund-calculator", "Is that enough for an emergency?"] },
    own > 0 && owe > 0 && { key: "debt", big: pct((owe / own) * 100), text: `is your debt-to-asset ratio: what you owe next to what you own. ${owe / own > 0.5 ? "Over half is borrowed, which leaves little room if prices fall." : "It should fall as you repay."}`, link: ["/debt-payoff-planner", "Plan your payments"] },
    biggest && share >= 40 && own > biggest.amount && { key: "one", big: pct(share), text: `of what you own is one thing: ${biggest.name || "an unnamed item"}. If its price falls, so does your net worth.` },
    noHome !== null && { key: "home", big: signed(noHome), text: "is your net worth without your home and its loan. It's a stricter test, because you can't easily spend a home." },
    percentile !== null && { key: "world", big: percentile >= 50 ? `Top ${Math.max(0.1, Number((100 - percentile).toFixed(1)))}%` : `Over ${Math.floor(percentile)}%`, text: percentile >= 50 ? "of the world's adults by net worth, roughly." : "of the world's adults have less than you, roughly.", link: ["/net-worth-percentile", "See the full ranking"] },
  ].filter(Boolean);
  if (!says.length) return null;
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What your number says</h2>
      <ul className="mt-3 divide-y divide-[#111814]/10 dark:divide-[#eef1ec]/10">
        {says.map((s) => (
          <li key={s.key} className="py-3.5 last:pb-0">
            <p className={`font-display text-[21px] font-bold tabular-nums tracking-[-0.01em] ${ink}`}>{s.big}</p>
            <p className={`mt-0.5 text-[13.5px] leading-6 ${muted}`}>
              {s.text}{" "}
              {s.link && <Link to={s.link[0]} className={`font-semibold underline decoration-current/30 underline-offset-4 ${green}`}>{s.link[1]}</Link>}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
