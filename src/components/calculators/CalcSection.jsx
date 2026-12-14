// A written section on a calculator or verdict page ("What is X", "How is
// it calculated"): a white card with a numbered heading. The number comes
// from a CSS counter (see .calc-section in index.css), so sections number
// themselves in page order without each page passing one. `.calc-prose`
// styles the paragraphs, lists and formula boxes inside. On a wide card
// (container query, so it follows the card's width, not the screen's) the
// heading sits in a left column and the text on the right.
export default function CalcSection({ title, children, numbered = true }) {
  return (
    <section
      className={`calc-section @container mt-6 rounded-3xl border border-[#111814]/8 bg-[#ffffff] p-6 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.4)] first:mt-0 dark:border-[#eef1ec]/10 dark:bg-[#0f1714] dark:shadow-none sm:p-9 ${numbered ? "calc-numbered" : ""}`}
    >
      <div className="@3xl:grid @3xl:grid-cols-[260px_minmax(0,1fr)] @3xl:gap-12">
      <div className="flex items-start gap-3.5 @3xl:sticky @3xl:top-28 @3xl:flex-col @3xl:gap-4 @3xl:self-start">
        {numbered && (
          <span
            aria-hidden="true"
            className="calc-num mt-[3px] flex h-8 min-w-8 flex-none items-center justify-center rounded-lg bg-[#047857]/10 px-1.5 font-mono-tech text-[12.5px] font-semibold text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]"
          />
        )}
        <h2 className="font-display text-[22px] font-extrabold leading-tight tracking-[-0.015em] text-[#111814] dark:text-[#eef1ec] sm:text-[25px] @3xl:text-[23px]">
          {title}
        </h2>
      </div>
      <div className="calc-prose mt-5 max-w-[70ch] @3xl:mt-0 space-y-4 text-[15px] leading-[1.8] text-[#111814]/70 dark:text-[#eef1ec]/68">
        {children}
      </div>
      </div>
    </section>
  );
}
