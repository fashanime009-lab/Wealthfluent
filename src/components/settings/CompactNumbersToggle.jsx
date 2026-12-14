import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";

// A finance app with numbers running into lakhs/crores or millions benefits
// from a compact display. This setting is read by formatCurrency() and takes
// effect immediately anywhere that util is used.
export default function CompactNumbersToggle() {
  const { settings, setCompactNumbers } = useSettings();
  const full = formatCurrency(12345000, settings.currency, false);
  const compact = formatCurrency(12345000, settings.currency, true);
  const on = settings.compactNumbers;

  return (
    <div className="flex flex-col gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <div>
        <h3 id="compact-numbers-label" className="text-[14.5px] font-bold text-[#111814] dark:text-[#eef1ec]">
          Compact numbers
        </h3>
        <p className="mt-1 text-[13px] text-[#111814]/60 dark:text-[#eef1ec]/55">Shorten large amounts so they're easier to read.</p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#f4f7f2] px-3 py-2 font-mono-tech text-[13px] tabular-nums dark:bg-[#ffffff]/[0.04]">
          <span className={on ? "text-[#111814]/35 line-through dark:text-[#eef1ec]/35" : "font-bold text-[#111814] dark:text-[#eef1ec]"}>{full}</span>
          <span className="text-[#111814]/35 dark:text-[#eef1ec]/35">→</span>
          <span className={on ? "font-bold text-[#047857] dark:text-[#34d399]" : "text-[#111814]/35 dark:text-[#eef1ec]/35"}>{compact}</span>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-labelledby="compact-numbers-label"
        aria-checked={on}
        onClick={() => setCompactNumbers(!on)}
        className={`relative h-8 w-14 flex-shrink-0 rounded-full transition-colors duration-300 ${
          on ? "bg-[#047857] dark:bg-[#34d399]" : "bg-[#111814]/15 dark:bg-[#eef1ec]/15"
        }`}
      >
        <span
          className={`absolute top-1 h-6 w-6 rounded-full bg-[#ffffff] shadow-[0_2px_6px_rgba(0,0,0,0.3)] transition-[left] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            on ? "left-7" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}
