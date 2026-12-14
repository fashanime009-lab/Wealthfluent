import { useEffect, useState } from "react";
import { registerSection } from "@/components/calculators/text/textStyleStore";
import { Plus } from "lucide-react";

// Pages used to separate the FAQ from the section above with a hairline
// (className="border-t … pt-10"). Sections are cards now, so drop those
// border/padding classes and keep any margin, adding one if there was none.
function spacing(className) {
  if (!className) return "";
  const kept = className.split(/\s+/).filter((c) => c && !/^(dark:)?border/.test(c) && !/^pt-/.test(c));
  if (!kept.some((c) => /^mt-/.test(c))) kept.push("mt-12");
  return kept.join(" ");
}

export default function VerdictFAQ({ items, className = "" }) {
  const [open, setOpen] = useState(0);
  // Listed in the guide-style "On this page" menu (DEMO), never as a tab.
  useEffect(() => registerSection("common-questions", "Common questions", "faq"), []);

  return (
    <section id="common-questions" className={`scroll-mt-36 ${spacing(className)}`}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-[22px] font-extrabold tracking-[-0.015em] text-[#111814] dark:text-[#eef1ec] sm:text-[25px]">
          Common questions
        </h2>
        <span className="font-mono-tech text-[12px] text-[#111814]/45 dark:text-[#eef1ec]/40">{items.length} answers</span>
      </div>
      <div className="mt-5 space-y-2.5">
        {items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div
              key={i}
              className={`rounded-2xl border bg-[#ffffff] transition dark:bg-[#0f1714] ${
                isOpen
                  ? "border-[#047857]/30 shadow-[0_18px_36px_-28px_rgba(4,120,87,0.55)] dark:border-[#34d399]/30"
                  : "border-[#111814]/8 hover:border-[#111814]/18 dark:border-[#eef1ec]/10 dark:hover:border-[#eef1ec]/20"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
              >
                <span className="text-[15px] font-semibold text-[#111814] dark:text-[#eef1ec]">{item.q}</span>
                <span
                  className={`flex h-7 w-7 flex-none items-center justify-center rounded-full transition ${
                    isOpen
                      ? "rotate-45 bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#0b1210]"
                      : "bg-[#111814]/6 text-[#111814]/60 dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/60"
                  }`}
                >
                  <Plus size={15} strokeWidth={2.5} aria-hidden="true" />
                </span>
              </button>
              {/* Always rendered, never conditionally mounted — every page
                  that uses this component also ships FAQPage JSON-LD (see
                  faqSchema in seo/schema.js) built from these same items, and
                  an answer missing from the HTML gets FAQ rich results
                  rejected. Closed answers are hidden with CSS instead, so
                  they stay in the DOM and the prerendered snapshot. */}
              <p
                className={`px-5 pb-5 text-[14px] leading-7 text-[#111814]/68 dark:text-[#eef1ec]/65 sm:px-6 ${isOpen ? "" : "hidden"}`}
              >
                {item.a}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
