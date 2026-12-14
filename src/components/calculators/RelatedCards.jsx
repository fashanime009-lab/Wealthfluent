import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

// "Related" / "Keep going" links at the end of a calculator or verdict
// page, as cards: a small kind label (when given), the page name and a
// one-line note.
export default function RelatedCards({ title = "Related", items }) {
  return (
    <section className="mt-6 rounded-3xl border border-[#111814]/8 bg-[#ffffff] p-6 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.4)] first:mt-0 dark:border-[#eef1ec]/10 dark:bg-[#0f1714] dark:shadow-none sm:p-9">
      <h2 className="font-display text-[22px] font-extrabold tracking-[-0.015em] text-[#111814] dark:text-[#eef1ec] sm:text-[25px]">
        {title}
      </h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-[#111814]/8 bg-[#f4f7f2] p-5 transition hover:-translate-y-0.5 hover:border-[#047857]/35 hover:bg-[#ffffff] hover:shadow-[0_16px_30px_-22px_rgba(4,120,87,0.55)] dark:border-[#eef1ec]/8 dark:bg-[#ffffff]/[0.035] dark:hover:border-[#34d399]/35 dark:hover:bg-[#ffffff]/[0.06]"
            >
              <span>
                {item.kind && (
                  <span className="text-[11.5px] font-semibold uppercase tracking-wide text-[#047857] dark:text-[#34d399]">
                    {item.kind}
                  </span>
                )}
                <span className={`block text-[15px] font-bold text-[#111814] dark:text-[#eef1ec] ${item.kind ? "mt-1" : ""}`}>
                  {item.label}
                </span>
                {item.note && (
                  <span className="mt-1 block text-[13px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">{item.note}</span>
                )}
              </span>
              <ArrowUpRight
                size={18}
                aria-hidden="true"
                className="mt-0.5 flex-none text-[#111814]/35 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#047857] dark:text-[#eef1ec]/35 dark:group-hover:text-[#34d399]"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
