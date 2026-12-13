import { Link } from "react-router-dom";

// The heading every home page section uses: a small pill label, the title,
// an optional line of text, and an optional "see all" link on the right.
// `onDark` is for sections on the deep-green verdict band.
export default function SectionHead({ eyebrow, title, text, link, onDark = false }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-[60ch]">
        {eyebrow && (
          <span
            className={`inline-block rounded-full px-3 py-1 text-[12.5px] font-semibold ${
              onDark ? "bg-[#34d399]/12 text-[#34d399]" : "bg-[#047857]/10 text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]"
            }`}
          >
            {eyebrow}
          </span>
        )}
        <h2
          className={`font-display mt-3 text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-[34px] ${
            onDark ? "text-[#eef1ec]" : "text-[#111814] dark:text-[#eef1ec]"
          }`}
        >
          {title}
        </h2>
        {text && (
          <p className={`mt-3 text-[15px] leading-7 ${onDark ? "text-[#eef1ec]/65" : "text-[#111814]/65 dark:text-[#eef1ec]/65"}`}>
            {text}
          </p>
        )}
      </div>
      {link && (
        <Link
          to={link.to}
          className={`inline-flex h-10 flex-shrink-0 items-center gap-1.5 self-start rounded-full border px-4 text-[13.5px] font-semibold transition sm:self-auto ${
            onDark
              ? "border-[#eef1ec]/20 text-[#eef1ec] hover:border-[#eef1ec]/50"
              : "border-[#111814]/15 bg-[#ffffff] text-[#111814] hover:border-[#111814]/40 dark:border-[#eef1ec]/15 dark:bg-[#0f1714] dark:text-[#eef1ec] dark:hover:border-[#eef1ec]/40"
          }`}
        >
          {link.label} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}
