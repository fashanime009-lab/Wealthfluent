import { ChevronDown } from "lucide-react";

const ink = "text-[#111814] dark:text-[#eef1ec]";
const muted = "text-[#111814]/60 dark:text-[#eef1ec]/60";

// Sliders most people leave alone, folded away behind a line that shows
// what they're set to.
export default function MoreInputs({ title, summary, children }) {
  return (
    <details className="group rounded-xl bg-[#f6f7f3] dark:bg-[#0b1210]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className={`block text-[14px] font-semibold ${ink}`}>{title}</span>
          <span className={`mt-0.5 block text-[12.5px] leading-5 ${muted}`}>{summary}</span>
        </span>
        <ChevronDown size={18} aria-hidden="true" className={`flex-none transition-transform group-open:rotate-180 ${muted}`} />
      </summary>
      <div className="space-y-7 px-4 pb-5 pt-3">{children}</div>
    </details>
  );
}
