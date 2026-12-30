import SliderField from "@/components/calculators/SliderField";
import { ink, muted } from "@/components/plan/styles";

const WAYS = [
  { id: "percent", label: "By a %" },
  { id: "amount", label: "By an amount" },
];

/** The yearly raise, as a percentage or a fixed amount: { by, value }. */
export default function RaiseInput({ raise, onChange, monthly, percentBounds, step, fmt }) {
  // Switching keeps next year's raise about the same size.
  const switchTo = (by) => {
    if (by === raise.by) return;
    if (by === "amount") onChange({ by, value: Math.max(1, Math.round((monthly * raise.value) / 100 / step)) * step });
    else onChange({ by, value: monthly > 0 ? Math.min(percentBounds.max, Math.round((raise.value / monthly) * 100)) : 10 });
  };
  return (
    <div>
      <div className="mb-4 flex gap-1 rounded-full bg-[#111814]/[0.06] p-1 dark:bg-[#eef1ec]/[0.08]" role="group" aria-label="How to raise the SIP">
        {WAYS.map((w) => (
          <button
            key={w.id}
            type="button"
            aria-pressed={raise.by === w.id}
            onClick={() => switchTo(w.id)}
            className={`h-9 flex-1 rounded-full text-[13px] font-semibold transition ${raise.by === w.id ? `bg-[#ffffff] shadow-sm dark:bg-[#24332c] ${ink}` : muted}`}
          >
            {w.label}
          </button>
        ))}
      </div>
      {raise.by === "percent" ? (
        <SliderField label="Raise it every year by" value={raise.value} onChange={(value) => onChange({ by: "percent", value })} {...percentBounds} suffix="%" hint="Many people match it to their yearly pay rise." />
      ) : (
        <SliderField label="Raise it every year by" value={raise.value} onChange={(value) => onChange({ by: "amount", value })} min={0} max={Math.max(step * 10, Math.ceil(monthly / step) * step)} step={step} format={fmt} hint="Added to the monthly amount once a year." />
      )}
    </div>
  );
}
