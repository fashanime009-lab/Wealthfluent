import { muted } from "@/components/plan/styles";

const plus = "text-[#047857] dark:text-[#34d399]";
const minus = "text-[#b42318] dark:text-[#ff8a73]";

/** + money left in green, - overspent in red. The sign says it without the colour. */
export default function Balance({ value, fmt, className = "" }) {
  const flat = Math.abs(value) < 0.5;
  return (
    <span className={`font-mono-tech whitespace-nowrap font-semibold tabular-nums ${flat ? muted : value > 0 ? plus : minus} ${className}`}>
      {flat ? "" : value > 0 ? "+" : "−"}
      {fmt(Math.abs(value))}
    </span>
  );
}
