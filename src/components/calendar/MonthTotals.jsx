import { KIND } from "@/components/budget/kinds";
import { monthSplit } from "@/services/tools/moneyCalendar";

/** The month's money in, needs, wants and savings, as the budget splits them. */
export default function MonthTotals({ month, fmt }) {
  const s = monthSplit(month);
  const parts = [
    ["Money in", s.in, null],
    ["Needs", s.need, KIND.need.color],
    ["Wants", s.want, KIND.want.color],
    ["Other bills", s.other, null],
    ["Savings", s.save, KIND.save.color],
  ].filter(([name, value]) => value > 0 || name === "Money in");
  const short = s.left < -0.5;
  return (
    <dl aria-label="This month's totals" className="mt-5 flex flex-wrap gap-x-7 gap-y-3 rounded-2xl bg-white/[0.05] px-4 py-3.5 sm:px-5">
      {parts.map(([name, value, color]) => (
        <div key={name}>
          <dt className="flex items-center gap-1.5 text-[12.5px] text-[#eef1ec]/65">{color && <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: color }} />}{name}</dt>
          <dd className="font-mono-tech mt-0.5 text-[15.5px] font-semibold tabular-nums text-[#eef1ec]">{fmt(value)}</dd>
        </div>
      ))}
      <div>
        <dt className="text-[12.5px] text-[#eef1ec]/65">{short ? "Short by" : "Left"}</dt>
        <dd className={`font-mono-tech mt-0.5 text-[15.5px] font-semibold tabular-nums ${short ? "text-[#ff8a73]" : "text-[#34d399]"}`}>{fmt(Math.abs(s.left))}</dd>
      </div>
    </dl>
  );
}
