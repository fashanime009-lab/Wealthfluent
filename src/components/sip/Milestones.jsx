import { card, green, ink, muted } from "@/components/plan/styles";
import { inYears } from "@/components/plan/time";

/** How long each equal slice of the money takes, so compounding can be seen. */
export default function Milestones({ marks, fmt }) {
  const longest = Math.max(...marks.steps.map((s) => s.took));
  const faster = marks.steps.length > 1 && marks.steps.at(-1).took < marks.steps[0].took;
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>{faster ? `Each ${fmt(marks.size)} comes faster` : `Every ${fmt(marks.size)} on the way`}</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>
        {faster ? "The first one is the slowest, because it's nearly all your own money. Later ones get help from growth." : "How long each one takes at the return you entered."}
      </p>
      <ol className="mt-5 space-y-4">
        {marks.steps.map((s, i) => (
          <li key={s.total}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[14px]">
              <span className={ink}>
                {i === 0 ? "First" : "Next"} <span className="font-mono-tech font-semibold tabular-nums">{fmt(marks.size)}</span>
              </span>
              <span className={`font-semibold ${green}`}>{inYears(s.took)}</span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-[#111814]/[0.07] dark:bg-[#eef1ec]/10" aria-hidden="true">
              <div className="h-full rounded-full bg-[#1fae7c]" style={{ width: `${(s.took / longest) * 100}%` }} />
            </div>
            <p className={`mt-1 text-[12.5px] ${muted}`}>
              {fmt(s.total)} after {inYears(s.at)}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
