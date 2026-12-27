import { useId } from "react";
import { field, ink } from "@/components/plan/styles";
import { YEARS_BACK } from "@/services/tools/budgetPlan";
import { pad } from "@/services/tools/months";

const NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const select = `h-11 px-2 text-[14px] font-semibold ${field} ${ink}`;

/** A month ("2026-11") as two lists, up to `now` and 50 years back. */
export default function MonthYear({ value, onChange, now, label }) {
  const id = useId();
  const [year, month] = value.split("-");
  const thisYear = Number(now.slice(0, 4));
  const pick = (y, m) => {
    const next = `${y}-${m}`;
    onChange(next > now ? now : next);
  };
  return (
    <span className="flex gap-2" role="group" aria-label={label}>
      <label htmlFor={`${id}-m`} className="sr-only">{label}: month</label>
      <select id={`${id}-m`} value={month} onChange={(e) => pick(year, e.target.value)} className={select}>
        {NAMES.map((name, i) => (
          <option key={name} value={pad(i + 1)} disabled={`${year}-${pad(i + 1)}` > now}>{name}</option>
        ))}
      </select>
      <label htmlFor={`${id}-y`} className="sr-only">{label}: year</label>
      <select id={`${id}-y`} value={year} onChange={(e) => pick(e.target.value, month)} className={select}>
        {Array.from({ length: YEARS_BACK + 1 }, (_, i) => (
          <option key={i} value={String(thisYear - i)}>{thisYear - i}</option>
        ))}
      </select>
    </span>
  );
}
