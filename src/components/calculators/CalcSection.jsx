import { useEffect } from "react";
import { registerSection, setActiveSection, slugify, useSections, useTextStyle } from "./text/textStyleStore";
import { highlightNumbers } from "./text/highlightNumbers";
import GuideNav from "./text/GuideNav";
import TabsBar from "./text/TabsBar";
import StyleSwitcher from "./text/StyleSwitcher";

// A written section on a calculator or verdict page ("What is X", "How is
// it calculated"). DEMO: rendered in one of three styles (see
// text/textStyleStore.js) so they can be compared on real pages:
//
//  - guide:    one clean reading column, numbers highlighted, with an
//              "On this page" menu and reading progress (GuideNav).
//  - tabs:     a tab bar over all sections; one topic shown at a time.
//  - magazine: editorial: big margin numbers, serif headings, drop cap.
//
// Section numbers come from a CSS counter (.calc-numbered in index.css), so
// they're right in the prerendered HTML too. Every style keeps every
// section's text in the HTML; tabs only hide the inactive ones with CSS.
export default function CalcSection({ title, children }) {
  const style = useTextStyle();
  const id = slugify(title);
  const { sections, active } = useSections();
  useEffect(() => registerSection(id, title), [id, title]);

  const index = sections.findIndex((x) => x.id === id);
  const isFirst = index === 0;
  const tabs = sections.filter((x) => x.kind === "section");
  const tabIndex = tabs.findIndex((x) => x.id === id);
  const extras = isFirst && (
    <>
      {style === "guide" && <GuideNav />}
      <StyleSwitcher />
    </>
  );

  if (style === "tabs") {
    const hidden = active !== null && active !== id;
    const prev = tabs[tabIndex - 1];
    const next = tabs[tabIndex + 1];
    const jump = (t) => {
      setActiveSection(t.id);
      document.getElementById(tabs[0].id)?.parentElement?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    return (
      <>
        {isFirst && <TabsBar />}
        {extras}
        <section
          id={id}
          role="tabpanel"
          className={`calc-numbered @container scroll-mt-32 rounded-3xl border border-[#111814]/8 bg-[#ffffff] p-6 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.4)] dark:border-[#eef1ec]/10 dark:bg-[#0f1714] dark:shadow-none sm:p-10 ${hidden ? "hidden" : "mt-6 first:mt-0"}`}
        >
          <div className="@3xl:grid @3xl:grid-cols-[250px_minmax(0,1fr)] @3xl:gap-12">
            <div className="@3xl:sticky @3xl:top-28 @3xl:self-start">
              {/* Hidden tabs don't count in a CSS counter, so number from the tab list */}
              <span className={`font-mono-tech text-[12px] font-semibold text-[#047857] dark:text-[#34d399] ${tabIndex < 0 ? "calc-num" : ""}`} aria-hidden="true">
                {tabIndex >= 0 ? `${String(tabIndex + 1).padStart(2, "0")} / ${String(tabs.length).padStart(2, "0")}` : null}
              </span>
              <h2 className="font-display mt-2 text-[24px] font-extrabold leading-tight tracking-[-0.015em] text-[#111814] dark:text-[#eef1ec] sm:text-[27px]">
                {title}
              </h2>
            </div>
            <div className="mt-5 @3xl:mt-0">
              <div className="calc-prose max-w-[68ch] space-y-4 text-[15.5px] leading-[1.8] text-[#111814]/72 dark:text-[#eef1ec]/70">
                {highlightNumbers(children, "font-semibold text-[#111814] dark:text-[#eef1ec]")}
              </div>
              {tabIndex >= 0 && (prev || next) && (
                <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-[#111814]/8 pt-5 dark:border-[#eef1ec]/8">
                  {prev ? (
                    <button type="button" onClick={() => jump(prev)} className="text-left text-[13px] text-[#111814]/55 hover:text-[#111814] dark:text-[#eef1ec]/50 dark:hover:text-[#eef1ec]">
                      ← {prev.title}
                    </button>
                  ) : (
                    <span />
                  )}
                  {next && (
                    <button
                      type="button"
                      onClick={() => jump(next)}
                      className="rounded-full bg-[#047857] px-4 py-2 text-left text-[13px] font-semibold text-white transition hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#0b1210]"
                    >
                      Next: {next.title} →
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </>
    );
  }

  if (style === "magazine") {
    return (
      <>
        {extras}
        <section
          id={id}
          className="calc-numbered mag-section mt-16 scroll-mt-32 border-t-2 border-[#111814] pt-7 first:mt-0 dark:border-[#eef1ec] md:grid md:grid-cols-[130px_minmax(0,1fr)] md:gap-6"
        >
          <span
            aria-hidden="true"
            className="calc-num block font-display text-[44px] font-extrabold leading-none tracking-[-0.04em] text-[#047857] dark:text-[#34d399] md:text-[64px]"
          />
          <div>
            <h2 className="mt-3 font-serif text-[32px] font-bold leading-[1.08] tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec] md:mt-0 sm:text-[40px]">
              {title}
            </h2>
            <div className="calc-prose mag-prose mt-6 max-w-[66ch] space-y-5 text-[16.5px] leading-[1.85] text-[#111814]/75 dark:text-[#eef1ec]/72">
              {highlightNumbers(children, "font-semibold text-[#111814] underline decoration-[#f2c14e] decoration-2 underline-offset-4 dark:text-[#eef1ec]")}
            </div>
          </div>
        </section>
      </>
    );
  }

  // guide
  return (
    <>
      {extras}
      <section id={id} className="calc-numbered guide-section mx-auto mt-16 max-w-[720px] scroll-mt-36 first:mt-0">
        <p className="flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#047857] dark:text-[#34d399]">
          <span className="calc-num font-mono-tech" aria-hidden="true" />
          <span className="h-px w-8 bg-[#047857]/40 dark:bg-[#34d399]/40" />
        </p>
        <h2 className="font-display mt-2 text-[27px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#111814] dark:text-[#eef1ec] sm:text-[31px]">
          {title}
        </h2>
        <div className="calc-prose mt-5 space-y-5 text-[16px] leading-[1.85] text-[#111814]/72 dark:text-[#eef1ec]/70">
          {highlightNumbers(children, "rounded-md bg-[#047857]/[0.09] px-1 font-semibold text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]")}
        </div>
      </section>
    </>
  );
}
