import { Check } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const OPTIONS = [
  { value: "auto", label: "Auto", desc: "Light by day, dark by night — based on your device's own clock, checked every few minutes." },
  { value: "light", label: "Light", desc: "Always light." },
  { value: "dark", label: "Dark", desc: "Always dark." },
  { value: "system", label: "System", desc: "Matches your OS's own light/dark setting." },
];

// A tiny page mockup in light or dark colours.
function Mini({ dark }) {
  const bg = dark ? "#0b1210" : "#eef1ec";
  const card = dark ? "#16211d" : "#ffffff";
  const line = dark ? "rgba(238,241,236,0.18)" : "rgba(17,24,20,0.12)";
  return (
    <div className="h-full w-full p-2" style={{ background: bg }}>
      <div className="h-1.5 w-8 rounded-full" style={{ background: line }} />
      <div className="mt-1.5 rounded-md p-1.5" style={{ background: card }}>
        <div className="h-1.5 w-10 rounded-full bg-[#34d399]" />
        <div className="mt-1 h-1 w-14 rounded-full" style={{ background: line }} />
        <div className="mt-1 h-1 w-9 rounded-full" style={{ background: line }} />
      </div>
    </div>
  );
}

function Preview({ value }) {
  if (value === "light") return <Mini />;
  if (value === "dark") return <Mini dark />;
  // auto and system: half and half
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0">
        <Mini />
      </div>
      <div className="absolute inset-0" style={{ clipPath: value === "auto" ? "polygon(100% 0, 100% 100%, 0 100%)" : "inset(0 0 0 50%)" }}>
        <Mini dark />
      </div>
    </div>
  );
}

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const current = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[0];

  return (
    <div className="px-6 py-6 sm:px-8">
      <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {OPTIONS.map((opt) => {
          const active = theme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(opt.value)}
              className={`group rounded-2xl p-1.5 text-left transition duration-200 hover:-translate-y-0.5 ${
                active
                  ? "bg-[#047857]/10 ring-2 ring-[#047857] dark:bg-[#34d399]/10 dark:ring-[#34d399]"
                  : "bg-[#f4f7f2] ring-1 ring-[#111814]/6 hover:ring-[#111814]/20 dark:bg-[#ffffff]/[0.04] dark:ring-[#eef1ec]/8 dark:hover:ring-[#eef1ec]/20"
              }`}
            >
              <div className="h-[70px] overflow-hidden rounded-xl ring-1 ring-[#111814]/8 dark:ring-[#eef1ec]/10">
                <Preview value={opt.value} />
              </div>
              <div className="flex items-center justify-between px-1.5 pb-0.5 pt-2">
                <span className="text-[13.5px] font-bold text-[#111814] dark:text-[#eef1ec]">{opt.label}</span>
                {active && (
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#0b1210]">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[13px] text-[#111814]/60 dark:text-[#eef1ec]/55">{current.desc}</p>
    </div>
  );
}
