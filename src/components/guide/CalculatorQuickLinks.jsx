import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { card, green, ink, muted, panel } from "@/components/plan/styles";

const LINKS = [
  { to: "/networth-calculator", title: "Net Worth Calculator", desc: "Add up what you own and owe in 1 minute" },
  { to: "/fire-calculator", title: "FIRE Calculator", desc: "When could you stop working?" },
  { to: "/learn/budgeting-basics", title: "Budget planner", desc: "Split your pay with the 50/30/20 rule" },
];

/** For visitors who came to a guide looking for a calculator (`quickLinks: true`). */
export default function CalculatorQuickLinks() {
  return (
    <div className={`${card} p-4 sm:p-5`}>
      <p id="quick-links-title" className={`font-display text-[17px] font-bold tracking-[-0.01em] ${ink}`}>
        Just want a number?
      </p>
      <ul aria-labelledby="quick-links-title" className="mt-3 grid gap-2.5 sm:grid-cols-3">
        {LINKS.map(({ to, title, desc }) => (
          <li key={to}>
            <Link
              to={to}
              className={`group block h-full border border-transparent px-3.5 py-3 transition hover:border-[#047857]/40 dark:hover:border-[#34d399]/40 ${panel}`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className={`text-[14px] font-semibold leading-5 ${ink}`}>{title}</span>
                <ArrowRight size={15} aria-hidden="true" className={`flex-none transition-transform group-hover:translate-x-0.5 ${green}`} />
              </span>
              <span className={`mt-1 block text-[12.5px] leading-[1.45] ${muted}`}>{desc}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
