import { useEffect, useState } from "react";
import { useSections } from "./textStyleStore";

// "Guide" style: an "On this page" menu that follows the reader. On wide
// screens it sits in the empty margin left of the page; on smaller ones it's
// a strip of chips under the header. Shown only while the written sections
// are on screen, with the current one highlighted and a reading-progress bar.
export default function GuideNav() {
  const { sections } = useSections();
  const [s, setS] = useState({ show: false, current: null, progress: 0, wide: false });

  useEffect(() => {
    const update = () => {
      const els = sections.map((x) => document.getElementById(x.id));
      if (!els.length || els.some((e) => !e)) return;
      const vh = window.innerHeight;
      const first = els[0].getBoundingClientRect();
      const last = els[els.length - 1].getBoundingClientRect();
      let current = sections[0].id;
      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top < 170) current = sections[i].id;
      });
      const span = last.bottom - first.top - vh * 0.6;
      setS({
        show: first.top < vh * 0.7 && last.bottom > 140,
        current,
        progress: Math.min(1, Math.max(0, (vh * 0.4 - first.top) / (span > 0 ? span : 1))),
        wide: window.matchMedia("(min-width: 1360px)").matches,
      });
    };
    const raf = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  if (sections.length < 2) return null;
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const vis = s.show ? "opacity-100" : "pointer-events-none opacity-0";

  if (s.wide) {
    return (
      <nav
        aria-label="On this page"
        className={`fixed top-32 z-30 w-[200px] transition-opacity duration-300 ${vis}`}
        style={{ left: "max(20px, calc(50% - 512px - 214px))" }}
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111814]/45 dark:text-[#eef1ec]/40">On this page</p>
        <ol className="mt-3 space-y-0.5 border-l border-[#111814]/10 dark:border-[#eef1ec]/10">
          {sections.map((x) => {
            const on = s.current === x.id;
            return (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => go(x.id)}
                  className={`-ml-px block w-full border-l-2 py-1.5 pl-3.5 text-left text-[13px] leading-snug transition ${
                    on
                      ? "border-[#047857] font-semibold text-[#111814] dark:border-[#34d399] dark:text-[#eef1ec]"
                      : "border-transparent text-[#111814]/55 hover:text-[#111814] dark:text-[#eef1ec]/50 dark:hover:text-[#eef1ec]"
                  }`}
                >
                  {x.title}
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10">
          <div className="h-full rounded-full bg-[#047857] dark:bg-[#34d399]" style={{ width: `${s.progress * 100}%` }} />
        </div>
        <p className="mt-1.5 font-mono-tech text-[11px] text-[#111814]/45 dark:text-[#eef1ec]/40">{Math.round(s.progress * 100)}% read</p>
      </nav>
    );
  }

  return (
    <nav
      aria-label="On this page"
      className={`fixed inset-x-0 top-[72px] z-30 border-b border-[#111814]/8 bg-[#eef1ec]/92 backdrop-blur transition-opacity duration-300 dark:border-[#eef1ec]/8 dark:bg-[#0b1210]/92 lg:top-[84px] ${vis}`}
    >
      <div className="mx-auto flex max-w-5xl gap-1.5 overflow-x-auto px-5 py-2 sm:px-8 lg:px-12">
        {sections.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => go(x.id)}
            className={`max-w-[230px] flex-none truncate rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition ${
              s.current === x.id
                ? "bg-[#111814] text-white dark:bg-[#eef1ec] dark:text-[#111814]"
                : "text-[#111814]/60 hover:bg-[#111814]/6 dark:text-[#eef1ec]/55 dark:hover:bg-[#eef1ec]/8"
            }`}
          >
            {x.title}
          </button>
        ))}
      </div>
      <div className="h-0.5 bg-[#047857] dark:bg-[#34d399]" style={{ width: `${s.progress * 100}%` }} />
    </nav>
  );
}
