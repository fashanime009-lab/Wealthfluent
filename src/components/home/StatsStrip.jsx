import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { TOTAL_CALCULATORS } from "@/data/calculators";
import { LESSONS } from "@/data/lessons";

// What the site is, in four numbers, shown next to the visitor's own status
// card. Each tile goes somewhere, carries the same Blender 3D icon as the
// site guide (public/3d/nav-icon-*), and counts up once it scrolls into view.

// The real number is what's rendered (and prerendered); the count-up only
// replays it from zero when the tile first comes on screen.
function CountUp({ value }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || value === 0 || navigator.webdriver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / 1100);
          setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);
  return <span ref={ref}>{shown}</span>;
}

export default function StatsStrip() {
  const STATS = [
    { value: TOTAL_CALCULATORS, label: "free calculators", to: "/calculators", icon: "calculator" },
    { value: 5, label: "verdict tools", to: "/verdict", icon: "scale" },
    { value: LESSONS.length, label: "short lessons", to: "/learn", icon: "book" },
    { value: 0, label: "data sent off your device", to: "/privacy-policy", icon: "padlock", dark: true },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      {STATS.map((stat) => (
        <Link
          key={stat.label}
          to={stat.to}
          className={`group relative flex min-h-[150px] flex-col overflow-hidden rounded-3xl p-5 transition duration-300 hover:-translate-y-1 sm:min-h-[180px] sm:p-6 ${
            stat.dark
              ? "bg-[radial-gradient(260px_180px_at_80%_100%,#0d5a40_0%,#052e22_75%)] text-[#eef1ec] shadow-[0_24px_44px_-30px_rgba(5,46,34,0.9)]"
              : "bg-[#ffffff] shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 hover:shadow-[0_26px_44px_-28px_rgba(20,40,30,0.5)] dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10"
          }`}
        >
          <ArrowUpRight
            size={16}
            aria-hidden="true"
            className={`absolute right-4 top-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${
              stat.dark ? "text-[#eef1ec]/40 group-hover:text-[#34d399]" : "text-[#111814]/25 group-hover:text-[#047857] dark:text-[#eef1ec]/25 dark:group-hover:text-[#34d399]"
            }`}
          />
          <p
            className={`font-mono-tech text-[38px] font-semibold leading-none tabular-nums sm:text-[48px] ${
              stat.dark ? "text-[#34d399]" : "text-[#047857] dark:text-[#34d399]"
            }`}
          >
            <CountUp value={stat.value} />
          </p>
          <p className={`mt-2 max-w-[60%] text-[13px] leading-5 ${stat.dark ? "text-[#eef1ec]/70" : "text-[#111814]/60 dark:text-[#eef1ec]/55"}`}>
            {stat.label}
          </p>
          <img
            src={`/3d/nav-icon-${stat.icon}.webp`}
            alt=""
            aria-hidden="true"
            width="96"
            height="96"
            loading="lazy"
            className="pointer-events-none absolute -bottom-2 -right-2 h-[78px] w-[78px] drop-shadow-[0_10px_10px_rgba(10,40,30,0.25)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-[8deg] group-hover:scale-110 sm:h-24 sm:w-24"
          />
        </Link>
      ))}
    </div>
  );
}
