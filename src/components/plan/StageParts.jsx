// The pieces every dark 3D stage is made of.

export function Stat({ label, value, color }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
      <p className="flex items-center gap-1.5 text-[12px] text-[#eef1ec]/65">
        {color && <span className="h-2 w-2 flex-none rounded-[2px]" style={{ backgroundColor: color }} />}
        {label}
      </p>
      <p className="font-mono-tech mt-1 break-words text-[15px] font-semibold tabular-nums text-[#eef1ec]">{value}</p>
    </div>
  );
}

export const Strong = ({ children }) => <strong className="font-semibold text-[#eef1ec]">{children}</strong>;

export function Headline({ title, value, children, tone = "#34d399" }) {
  return (
    <div aria-live="polite">
      <p className="font-display text-[17px] font-bold text-[#eef1ec]">{title}</p>
      <p className="font-display mt-1 break-words text-[40px] font-extrabold leading-none tracking-[-0.03em] tabular-nums sm:text-[52px]" style={{ color: tone }}>
        {value}
      </p>
      <p className="mt-3 text-[14.5px] leading-6 text-[#eef1ec]/80">{children}</p>
    </div>
  );
}

/** A row of pills that picks one of `options`: [{ id, label }]. */
export function Pills({ options, value, onChange, label, className = "" }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={`h-9 rounded-full px-3.5 text-[12.5px] font-semibold transition ${o.id === value ? "bg-[#eef1ec] text-[#0b1210]" : "bg-white/10 text-[#eef1ec]/85 hover:bg-white/20"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
