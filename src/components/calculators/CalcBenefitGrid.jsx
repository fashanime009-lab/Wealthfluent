import { Check } from "lucide-react";

// Two-column tiles for "Benefits of X" / "Why this isn't what you'd expect".
export default function CalcBenefitGrid({ items }) {
  return (
    <div className="mt-2 grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <div
          key={item.title}
          className="rounded-2xl border border-[#111814]/6 bg-[#f4f7f2] p-5 transition hover:border-[#047857]/25 dark:border-[#eef1ec]/8 dark:bg-[#ffffff]/[0.035] dark:hover:border-[#34d399]/25"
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
