import { useId, useState } from "react";
import { field, ink, muted } from "./styles";

/** `locale` groups the digits (50,00,000) while it isn't being typed in. */
export default function NumberBox({ label, prefix, suffix, value, onChange, max = 1e12, hint, hideLabel = false, locale = null }) {
  const id = useId();
  // Its own text while typing, so the box can be emptied and "9." can be typed.
  const [text, setText] = useState(null);
  return (
    <div>
      <label htmlFor={id} className={hideLabel ? "sr-only" : `text-[13px] font-semibold ${ink}`}>{label}</label>
      <div className={`${hideLabel ? "" : "mt-1.5"} flex items-center gap-1.5 px-3 focus-within:ring-2 focus-within:ring-[#047857]/50 dark:focus-within:ring-[#34d399]/50 ${field}`}>
        {prefix && <span className={`text-[14px] ${muted}`}>{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          value={text ?? (value ? (locale ? value.toLocaleString(locale) : value) : "")}
          onFocus={() => setText(value ? String(value) : "")}
          onBlur={() => setText(null)}
          onChange={(e) => {
            const typed = e.target.value.replace(/[^\d.]/g, "");
            setText(typed);
            const n = Number(typed);
            if (Number.isFinite(n)) onChange(Math.min(max, n));
          }}
          className={`h-11 w-full min-w-0 bg-transparent font-mono-tech text-[15px] font-semibold tabular-nums outline-none placeholder:opacity-35 ${ink}`}
        />
        {suffix && <span className={`text-[14px] ${muted}`}>{suffix}</span>}
      </div>
      {hint && <p className={`mt-1 text-[12px] leading-4 ${muted}`}>{hint}</p>}
    </div>
  );
}
