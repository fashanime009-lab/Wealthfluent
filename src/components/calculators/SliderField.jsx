import { useId, useState } from "react";

// The newer calculator input (first used on the SIP Calculator): a label, a
// value pill you can click to type an exact number, a filled slider, and the
// slider's range underneath. Same rules as CalcField: amounts (fields with a
// `format`) may be typed well above the slider's max, since a real loan or
// balance can exceed the exploratory range; rates and years stop at max.
export default function SliderField({ label, value, onChange, min, max, step = 1, suffix = "", format, typedMax, hint }) {
  const id = useId();
  const [editing, setEditing] = useState(false);
  const show = (v) => (format ? format(v) : `${v}${suffix}`);
  const effectiveTypedMax = typedMax ?? (format ? max * 100 : max);
  const fill = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const handleTyped = (e) => {
    const raw = e.target.value;
    if (raw === "") return onChange(min);
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) onChange(Math.min(Math.max(parsed, min), effectiveTypedMax));
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`${id}-range`} className="text-[14px] font-semibold text-[#111814] dark:text-[#eef1ec]">
          {label}
        </label>
        {/* Shows the formatted value; turns into a plain number box while
            focused so an exact figure can be typed. */}
        <input
          id={`${id}-number`}
          aria-label={`${label}, exact value`}
          type={editing ? "number" : "text"}
          inputMode="decimal"
          min={min}
          max={effectiveTypedMax}
          step={step}
          value={editing ? value : show(value)}
          onFocus={() => setEditing(true)}
          onBlur={() => setEditing(false)}
          onChange={editing ? handleTyped : undefined}
          readOnly={!editing}
          className="w-[118px] flex-none rounded-lg sm:w-[150px] bg-[#047857]/10 px-3 py-1.5 text-right font-mono-tech text-[15px] font-semibold tabular-nums text-[#047857] outline-none ring-[#047857]/40 focus:ring-2 dark:bg-[#34d399]/10 dark:text-[#34d399] dark:ring-[#34d399]/40"
        />
      </div>
      <input
        id={`${id}-range`}
        type="range"
        aria-valuetext={show(value)}
        min={min}
        max={max}
        step={step}
        value={Math.min(value, max)}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--fill": `${fill}%` }}
        className="pill-range mt-4 w-full"
      />
      <div className="mt-2 flex justify-between font-mono-tech text-[11px] text-[#111814]/45 dark:text-[#eef1ec]/40">
        <span>{show(min)}</span>
        <span>{show(max)}</span>
      </div>
      {hint && <p className="mt-1 text-[11.5px] text-[#111814]/50 dark:text-[#eef1ec]/45">{hint}</p>}
    </div>
  );
}
