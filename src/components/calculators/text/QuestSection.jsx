import { useEffect, useRef, useState } from "react";
import { highlightNumbers } from "./highlightNumbers";
import { markRead, noMotion, useRead, useSections } from "./textStyleStore";

// "Quest" style: sections are levels on a path. Each gets an icon picked
// from its title, turns ✓ once you've scrolled through it, and a progress
// pill counts XP; finishing them all pops confetti and a badge.
const ICONS = [
  [/^(what is|what are|what's)/i, "💡"],
  [/\bvs\b|versus|better|compare/i, "⚔️"],
  [/calculat|formula|work out|how is|how much/i, "🧮"],
  [/benefit|why use|advantage/i, "🎁"],
  [/cost|fee|charge|tax/i, "💸"],
  [/rate|type|tenure|table|year-by-year/i, "📊"],
  [/example|default|numbers say/i, "🧪"],
  [/leaves out|doesn't show|mistake|stops being|limit/i, "🙈"],
  [/real numbers|find|check/i, "🔎"],
  [/what is|what are|meaning/i, "💡"],
];
const iconFor = (t) => ICONS.find(([re]) => re.test(t))?.[1] ?? "📘";
const XP = 20;

function Confetti() {
  const colors = ["#047857", "#34d399", "#f2c14e", "#1d4ed8", "#a21caf", "#ef4444"];
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {Array.from({ length: 70 }, (_, k) => (
        <i
          key={k}
          className="quest-confetti"
          style={{
            left: `${(k * 37) % 100}%`,
            background: colors[k % colors.length],
            animationDelay: `${(k % 14) * 45}ms`,
            "--dx": `${((k * 53) % 160) - 80}px`,
            "--rot": `${(k * 97) % 720}deg`,
          }}
        />
      ))}
    </div>
  );
}

export function QuestProgress() {
  const { sections } = useSections();
  const read = useRead();
  const levels = sections.filter((x) => x.kind === "section");
  const done = levels.filter((x) => read.has(x.id)).length;
  // Only once the reader has reached the first level: above that it would
  // just cover the tool or the cards.
  const firstId = levels[0]?.id;
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const el = firstId && document.getElementById(firstId);
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setStarted(e.isIntersecting || e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [firstId]);
  if (levels.length < 2 || !started) return null;
  const all = done === levels.length;
  return (
    <>
      {all && !noMotion() && <Confetti key="c" />}
      <div className="fixed bottom-4 right-4 z-40 lg:bottom-auto flex items-center gap-3 rounded-full bg-[#111814] py-2 pl-2 pr-4 text-[12.5px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(0,0,0,0.7)] ring-1 ring-white/10 lg:top-[100px]">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f2c14e] text-[15px]">{all ? "🏆" : "⭐"}</span>
        <span>
          <span className="block leading-tight">
            {done}/{levels.length} levels · <span className="text-[#f2c14e]">{done * XP} XP</span>
          </span>
          <span className="mt-1 block h-1 w-28 overflow-hidden rounded-full bg-white/15">
            <span className="block h-full rounded-full bg-[#34d399] transition-[width] duration-700" style={{ width: `${(done / levels.length) * 100}%` }} />
          </span>
        </span>
      </div>
    </>
  );
}

export default function QuestSection({ id, title, index, total, children }) {
  const read = useRead();
  const done = read.has(id);
  const endRef = useRef(null);

  useEffect(() => {
    const el = endRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && markRead(id), { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [id]);

  const last = index === total - 1;
  return (
    <section id={id} className="relative scroll-mt-32 pb-12">
      {/* the path */}
      {!last && (
        <span
          aria-hidden="true"
          className={`absolute bottom-0 left-[27px] top-14 hidden w-[3px] sm:block rounded-full sm:left-[35px] ${
            done ? "bg-[#34d399]" : "quest-dash"
          }`}
        />
      )}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-0 flex h-14 w-14 items-center justify-center rounded-2xl text-[26px] transition duration-500 sm:h-[72px] sm:w-[72px] sm:text-[32px] ${
          done
            ? "rotate-0 bg-[#047857] shadow-[0_12px_24px_-12px_rgba(4,120,87,0.9)] dark:bg-[#34d399]"
            : "-rotate-6 bg-[#ffffff] shadow-[0_12px_24px_-16px_rgba(20,40,30,0.5)] ring-1 ring-[#111814]/8 dark:bg-[#15211d] dark:ring-[#eef1ec]/10"
        }`}
      >
        {done ? <span className="text-white dark:text-[#0b1210]">✓</span> : iconFor(title)}
      </span>

      <div className="min-h-14 pl-[72px] sm:min-h-[72px] sm:pl-24">
      <p className="pt-1 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#047857] dark:text-[#34d399]">
        {index >= 0 ? `Level ${index + 1} ` : ""}{done ? "· complete +" + XP + " XP" : `· ${XP} XP`}
      </p>
      <h2 className="font-display mt-1 text-[24px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#111814] dark:text-[#eef1ec] sm:text-[30px]">
        {title}
      </h2>
      </div>
      <div className="calc-prose mt-5 sm:ml-24 max-w-[68ch] space-y-4 rounded-3xl bg-[#ffffff] p-6 text-[15.5px] leading-[1.8] text-[#111814]/75 shadow-[0_20px_40px_-34px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 dark:bg-[#0f1714] dark:text-[#eef1ec]/72 dark:ring-[#eef1ec]/8 sm:p-8">
        {highlightNumbers(children, "font-bold text-[#047857] dark:text-[#34d399]")}
        <span ref={endRef} className="block h-px" aria-hidden="true" />
      </div>
    </section>
  );
}
