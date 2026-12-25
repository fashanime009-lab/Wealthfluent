import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { useSettings } from "@/context/SettingsContext";
import { PLANNING_TOOLS } from "@/data/planningTools";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";
import SectionHead from "./SectionHead";

/** The tools that keep a plan, each with its own worked example. */
export default function PlanningTools() {
  const { currency, compactNumbers } = useSettings().settings;
  const fmt = (v) => formatCurrency(exampleAmount(v, currency), currency, compactNumbers);
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-12 pt-4 sm:px-8 sm:pb-16 lg:px-12">
      <SectionHead
        eyebrow="Planning tools"
        title="Make a plan, and come back to it"
        text="These remember what you enter on this device, so you can pick up where you left off."
        link={{ to: "/tools", label: "All tools" }}
      />
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5">
        {PLANNING_TOOLS.map(({ path, Icon, title, desc, setup, result }) => (
          <Link
            key={path}
            to={path}
            className={`group flex flex-col p-5 transition sm:last:odd:col-span-2 hover:-translate-y-0.5 hover:border-[#047857]/40 motion-reduce:hover:translate-y-0 dark:hover:border-[#34d399]/40 sm:p-6 ${card}`}
          >
            <span className="flex items-center gap-3">
              <Icon size={22} strokeWidth={2.2} aria-hidden="true" className={`flex-none ${green}`} />
              <h3 className={`font-display flex-1 text-[19px] font-bold leading-snug tracking-[-0.01em] ${ink}`}>{title}</h3>
              <ArrowRight size={17} aria-hidden="true" className={`flex-none transition-transform group-hover:translate-x-1 ${green}`} />
            </span>
            <p className={`mt-2 text-[14px] leading-6 ${muted}`}>{desc}</p>
            <div className="mt-auto pt-4">
              <p className={`px-4 py-3 text-[13px] leading-5 ${panel} ${muted}`}>
                Example: {setup(fmt)}. <span className={`font-semibold ${ink}`}>{result(fmt)}</span>
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
