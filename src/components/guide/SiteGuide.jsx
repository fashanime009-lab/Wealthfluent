import { Link } from "react-router-dom";
import { ArrowUpRight, X } from "lucide-react";
import { TOTAL_CALCULATORS } from "@/data/calculators";

// A real, structured walkthrough of the site — not a chatbot. Every tile is
// a clickable answer to "what is this and where do I go". Each place has
// the same Blender-rendered 3D icon as the navigation (public/3d/nav-icon-*).
const SECTIONS = [
  {
    title: "Calculators",
    to: "/calculators",
    icon: "calculator",
    desc: `${TOTAL_CALCULATORS}+ free tools — SIP, EMI, FD, retirement, FIRE and more. Enter your numbers, get an instant answer.`,
  },
  {
    title: "Verdict",
    to: "/verdict",
    icon: "scale",
    desc: "Stuck on a big decision — rent vs buy, pay off debt vs invest? This runs the real math and tells you which one wins.",
  },
  {
    title: "Goals",
    to: "/goals",
    icon: "target",
    desc: "Set a real savings goal — a trip, an emergency fund, a down payment — and log what you save toward it over time.",
  },
  {
    title: "Learn",
    to: "/learn",
    icon: "book",
    desc: "Short, plain-English lessons on money basics — compound interest, investing, debt — one a day if you want a streak.",
  },
  {
    title: "Insights",
    to: "/insights",
    icon: "chart",
    desc: "Real, computed observations about how money behaves — not news headlines.",
  },
  {
    title: "Settings",
    to: "/settings",
    icon: "gear",
    desc: "Set your currency once — every calculator and result across the whole site will use it automatically.",
  },
];

const STEPS = [
  "Pick a calculator, or go to Verdict for a specific decision.",
  "Type in your own numbers — results update instantly as you go.",
  "Nothing is saved or sent anywhere unless you choose to save a goal.",
];

export default function SiteGuide({ onNavigate, onClose }) {
  return (
    <div className="guide-in flex max-h-[80vh] flex-col overflow-hidden rounded-[28px] bg-[#ffffff] shadow-[0_40px_80px_-24px_rgba(10,40,30,0.55)] ring-1 ring-[#111814]/8 dark:bg-[#111a17] dark:ring-[#eef1ec]/10">
      {/* Header */}
      <div className="relative flex-shrink-0 overflow-hidden bg-[radial-gradient(320px_200px_at_85%_0%,#0d5a40_0%,#052e22_70%)] px-5 pb-5 pt-5">
        <img
          src="/3d/nav-icon-compass.webp"
          alt=""
          aria-hidden="true"
          width="96"
          height="96"
          className="guide-compass pointer-events-none absolute right-3 top-3 h-[84px] w-[84px] drop-shadow-[0_12px_14px_rgba(0,0,0,0.45)]"
        />
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#34d399]">Your 30-second tour</p>
        <h2 className="font-display mt-1 pr-24 text-[21px] font-extrabold leading-tight tracking-[-0.01em] text-[#eef1ec]">
          How FINAIW works
        </h2>
        <p className="mt-1 pr-24 text-[12.5px] leading-5 text-[#eef1ec]/65">
          A free personal finance toolkit — here's what's here and where to go.
        </p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="absolute bottom-4 right-4 grid h-8 w-8 place-items-center rounded-full bg-[#ffffff]/10 text-[#eef1ec]/80 transition hover:rotate-90 hover:bg-[#ffffff]/20 hover:text-[#eef1ec]"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="overflow-y-auto">
        {/* Quick start: a little timeline */}
        <div className="px-5 pb-2 pt-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#111814]/45 dark:text-[#eef1ec]/40">Quick start</p>
          <ol className="relative mt-3 space-y-3">
            <span aria-hidden="true" className="absolute bottom-3 left-[13px] top-3 w-0.5 rounded-full bg-gradient-to-b from-[#34d399] to-[#047857]/20" />
            {STEPS.map((text, i) => (
              <li key={text} className="guide-item relative flex items-start gap-3" style={{ "--i": i }}>
                <span className="relative grid h-7 w-7 flex-none place-items-center rounded-full bg-gradient-to-b from-[#34d399] to-[#047857] font-mono-tech text-[12px] font-bold text-white shadow-[0_6px_12px_-6px_rgba(4,120,87,0.9),inset_0_1px_0_rgba(255,255,255,0.35)]">
                  {i + 1}
                </span>
                <p className="pt-1 text-[13px] leading-5 text-[#111814]/75 dark:text-[#eef1ec]/75">{text}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Where to go: tiles with 3D icons */}
        <div className="px-5 pb-5 pt-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#111814]/45 dark:text-[#eef1ec]/40">Where to go</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {SECTIONS.map((s, i) => (
              <Link
                key={s.title}
                to={s.to}
                onClick={onNavigate}
                title={s.desc}
                className="guide-item group relative flex flex-col rounded-2xl bg-[#f4f7f2] p-3 transition duration-300 hover:-translate-y-1 hover:bg-[#ebf3ec] hover:shadow-[0_14px_24px_-16px_rgba(10,40,30,0.6)] dark:bg-[#ffffff]/[0.04] dark:hover:bg-[#ffffff]/[0.07]"
                style={{ "--i": i + 3 }}
              >
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="absolute right-2.5 top-2.5 text-[#111814]/25 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#047857] dark:text-[#eef1ec]/25 dark:group-hover:text-[#34d399]"
                />
                <img
                  src={`/3d/nav-icon-${s.icon}.webp`}
                  alt=""
                  aria-hidden="true"
                  width="44"
                  height="44"
                  loading="lazy"
                  className="h-11 w-11 drop-shadow-[0_6px_6px_rgba(10,40,30,0.22)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-[10deg] group-hover:scale-[1.18]"
                />
                <span className="font-display mt-2 text-[14px] font-bold text-[#111814] dark:text-[#eef1ec]">{s.title}</span>
                <span className="mt-0.5 line-clamp-3 text-[11.5px] leading-[1.45] text-[#111814]/55 dark:text-[#eef1ec]/50">{s.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Still stuck footer */}
      <div className="flex flex-shrink-0 items-center justify-between gap-3 border-t border-[#111814]/8 px-5 py-3 dark:border-[#eef1ec]/8">
        <p className="text-[12px] text-[#111814]/60 dark:text-[#eef1ec]/55">Still not sure where to start?</p>
        <div className="flex flex-shrink-0 gap-1.5">
          <Link
            to="/help"
            onClick={onNavigate}
            className="rounded-full bg-[#111814]/[0.06] px-3.5 py-1.5 text-[12px] font-bold text-[#111814] transition hover:bg-[#111814]/10 dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]"
          >
            Help
          </Link>
          <Link
            to="/contact"
            onClick={onNavigate}
            className="rounded-full bg-[#047857] px-3.5 py-1.5 text-[12px] font-bold text-white transition hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#0b1210]"
          >
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
