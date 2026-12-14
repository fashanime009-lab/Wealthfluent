import { Children, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { highlightNumbers } from "./highlightNumbers";

// "Stories" style: each section is a colourful card you tap through one
// paragraph at a time, with progress segments along the top (like phone
// stories). Every slide is in the HTML; the others are hidden with CSS.
const THEMES = [
  "bg-[#dff3e8] dark:bg-[#12302a]",
  "bg-[#fbefcf] dark:bg-[#342c14]",
  "bg-[#e3ebfb] dark:bg-[#18233a]",
  "bg-[#f3e4f3] dark:bg-[#2e1c2e]",
];
const ACCENT = ["#047857", "#a16207", "#1d4ed8", "#a21caf"];

export default function StoriesSection({ id, title, index, children }) {
  const slides = Children.toArray(children).filter((c) => c !== null && c !== false && c !== "");
  const [i, setI] = useState(0);
  const start = useRef(null);
  const n = slides.length;
  const t = Math.max(0, index) % THEMES.length;
  const go = (d) => setI((v) => Math.min(n - 1, Math.max(0, v + d)));

  return (
    <section
      id={id}
      className={`mt-8 scroll-mt-32 overflow-hidden rounded-[28px] first:mt-0 ${THEMES[t]} select-text`}
      onPointerDown={(e) => (start.current = e.clientX)}
      onPointerUp={(e) => {
        if (start.current === null) return;
        const dx = e.clientX - start.current;
        start.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div className="flex gap-1.5 px-6 pt-5 sm:px-10" aria-hidden="true">
        {slides.map((_, k) => (
          <span key={k} className="h-1 flex-1 overflow-hidden rounded-full bg-[#111814]/10 dark:bg-[#ffffff]/12">
            <span
              className="block h-full rounded-full transition-[width] duration-500"
              style={{ width: k <= i ? "100%" : "0%", background: ACCENT[t] }}
            />
          </span>
        ))}
      </div>

      <div className="px-6 pb-6 pt-6 sm:px-10 sm:pb-8">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono-tech text-[12px] font-semibold" style={{ color: ACCENT[t] }}>
            {i + 1} / {n}
          </span>
          <span className="text-[12px] text-[#111814]/50 dark:text-[#eef1ec]/45">Tap → or swipe</span>
        </div>
        <h2 className="font-display mt-2 text-[26px] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#111814] dark:text-[#eef1ec] sm:text-[34px]">
          {title}
        </h2>

        <div className="relative mt-5 min-h-[190px]">
          {slides.map((c, k) => (
            <div
              key={k}
              aria-hidden={k !== i}
              className={`calc-prose stories-slide space-y-4 text-[17px] leading-[1.75] text-[#111814]/80 dark:text-[#eef1ec]/80 sm:text-[19px] ${
                k === i ? "stories-in" : "hidden"
              }`}
            >
              {highlightNumbers(c, "font-extrabold text-[#111814] dark:text-[#ffffff]")}
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={i === 0}
            aria-label="Previous"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffffff]/70 text-[#111814] transition hover:bg-[#ffffff] disabled:opacity-30 dark:bg-[#ffffff]/10 dark:text-[#eef1ec]"
          >
            <ChevronLeft size={20} />
          </button>
          {i < n - 1 ? (
            <button
              type="button"
              onClick={() => go(1)}
              className="flex items-center gap-2 rounded-full px-5 py-3 text-[14px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(0,0,0,0.6)] transition hover:brightness-110"
              style={{ background: ACCENT[t] }}
            >
              Next <ChevronRight size={18} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setI(0)}
              className="rounded-full bg-[#111814] px-5 py-3 text-[14px] font-bold text-white dark:bg-[#eef1ec] dark:text-[#111814]"
            >
              ✓ Got it · replay
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
