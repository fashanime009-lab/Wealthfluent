import { Check } from "lucide-react";
import { useTextStyle } from "./text/textStyleStore";

// Two-column points for "Benefits of X" / "Why this isn't what you'd
// expect", drawn to match the page's text style (DEMO: see CalcSection).
export default function CalcBenefitGrid({ items }) {
  const style = useTextStyle();

  if (style === "magazine") {
    return (
      <div className="mt-4 grid gap-x-10 gap-y-7 sm:grid-cols-2">
        {items.map((item, i) => (
          <div key={item.title} className="border-t border-[#111814]/20 pt-4 dark:border-[#eef1ec]/20">
            <span className="font-mono-tech text-[12px] text-[#047857] dark:text-[#34d399]">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-1 font-serif text-[20px] font-bold leading-snug text-[#111814] dark:text-[#eef1ec]">{item.title}</h3>
            <p className="mt-1.5 text-[14.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/62">{item.text}</p>
          </div>
        ))}
      </div>
    );
  }

  if (style === "guide") {
    return (
      <ul className="mt-3 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.title} className="flex gap-3">
            <span className="mt-1 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-[#047857]/12 text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]">
              <Check size={12} strokeWidth={3} aria-hidden="true" />
            </span>
            <span>
              <h3 className="text-[15px] font-bold text-[#111814] dark:text-[#eef1ec]">{item.title}</h3>
              <p className="mt-1 text-[14px] leading-6 text-[#111814]/62 dark:text-[#eef1ec]/60">{item.text}</p>
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="mt-2 grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <div
          key={item.title}
          className="rounded-2xl border border-[#111814]/6 bg-[#f4f7f2] p-5 dark:border-[#eef1ec]/8 dark:bg-[#ffffff]/[0.035]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#0b1210]">
            <Check size={16} strokeWidth={2.75} aria-hidden="true" />
          </span>
          <h3 className="mt-3.5 text-[15px] font-bold text-[#111814] dark:text-[#eef1ec]">{item.title}</h3>
          <p className="mt-1.5 text-[13.5px] leading-6 text-[#111814]/62 dark:text-[#eef1ec]/62">{item.text}</p>
        </div>
      ))}
    </div>
  );
}
