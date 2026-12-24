import SliderField from "@/components/calculators/SliderField";
import { addMonths, monthName, monthsBetween } from "@/services/tools/months";
import { field, ink } from "./styles";

/** One extra payment, and the month it's made in. `start` is the plan's next month. */
export default function LumpField({ lump, start, onChange, max, step, fmt, hint }) {
  const month = monthsBetween(start, lump.month) < 0 ? start : lump.month;
  const choices = Math.max(24, monthsBetween(start, month) + 1);
  return (
    <>
      <SliderField label="One-off payment" value={lump.amount} onChange={(amount) => onChange({ amount, month })} min={0} max={max} step={step} format={fmt} hint={hint} />
      {lump.amount > 0 && (
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="plan-lump-month" className={`text-[14px] font-semibold ${ink}`}>Paid in</label>
          <select
            id="plan-lump-month"
            value={month}
            onChange={(e) => onChange({ ...lump, month: e.target.value })}
            className={`h-10 px-2.5 text-[14px] font-semibold ${field} ${ink}`}
          >
            {Array.from({ length: choices }, (_, i) => addMonths(start, i)).map((m) => (
              <option key={m} value={m}>{monthName(m)}</option>
            ))}
          </select>
        </div>
      )}
    </>
  );
}
