import { card, ink, muted } from "@/components/plan/styles";
import { PUT_IN } from "./colors";

const LEVELS = [
  { share: 0.5, name: "Half the time" },
  { share: 0.75, name: "3 times in 4" },
  { share: 0.9, name: "9 times in 10" },
  { share: 1, name: "Every time" },
];

/** The monthly SIP that would have been enough, for how often you want it to work. */
export default function HowSure({ history, needed, rate, fmt }) {
  const { runs, reached } = history;
  const rows = LEVELS.map((l) => ({ ...l, amount: history.sure(l.share) }));
  const most = Math.max(1, needed, rows.at(-1).amount);
  const row = (name, amount, strong) => (
    <li key={name}>
      <div className="flex items-baseline justify-between gap-3 text-[14px]">
        <span className={strong ? `font-semibold ${ink}` : ink}>{name}</span>
        <span className={`font-mono-tech font-semibold tabular-nums ${ink}`}>{fmt(amount)}</span>
      </div>
      <div className="mt-1.5 h-2.5 rounded-full bg-[#111814]/[0.07] dark:bg-[#eef1ec]/10" aria-hidden="true">
        <div className="h-full rounded-full" style={{ width: `${(amount / most) * 100}%`, backgroundColor: PUT_IN, opacity: strong ? 1 : 0.6 }} />
      </div>
    </li>
  );
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>How sure do you want to be?</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>The monthly SIP that would have reached your goal in real markets, over {runs.length} start years since {runs[0].start}.</p>
      <ul className="mt-5 space-y-4">
        {row(`Your plan, at a steady ${rate}%`, needed, true)}
        {rows.map((r) => row(r.name, r.amount, false))}
      </ul>
      <p className={`mt-4 text-[12.5px] leading-5 ${muted}`}>
        Your plan worked in {reached} of {runs.length}. All of it in US shares until the last day. Moving to safer funds as the date gets close cuts the risk of a late fall, and some of the growth.
      </p>
    </div>
  );
}
