import { TOTAL_CALCULATORS } from "@/data/calculators";
import { LESSONS } from "@/data/lessons";

// What the site is, in four numbers. Shown as tiles next to the visitor's
// own status card (see the home page).
export default function StatsStrip() {
  const STATS = [
    { value: String(TOTAL_CALCULATORS), label: "free calculators" },
    { value: "5", label: "verdict tools" },
    { value: String(LESSONS.length), label: "short lessons" },
    { value: "0", label: "data sent off your device" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      {STATS.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-5 dark:border-[#eef1ec]/10 dark:bg-[#0f1714] sm:p-6"
        >
          <p className="font-mono-tech text-[34px] font-semibold leading-none tabular-nums text-[#047857] dark:text-[#34d399] sm:text-[42px]">
            {stat.value}
          </p>
          <p className="mt-2 text-[13px] text-[#111814]/60 dark:text-[#eef1ec]/55">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
