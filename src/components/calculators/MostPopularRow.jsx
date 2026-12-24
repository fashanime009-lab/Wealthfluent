import { Link } from "react-router-dom";
import { MOST_POPULAR_TOOLS } from "@/data/mostPopularTools";

// The six most-used calculators, on /tools. GA4 showed visitors browsing
// the hub pages without opening anything, so this gives them a short way out.
export default function MostPopularRow() {
  return (
    <div>
      <h2 className="font-display text-[20px] font-bold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">
        Just need a quick answer? Most used calculators
      </h2>
      <div className="mt-3 flex gap-3 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        {MOST_POPULAR_TOOLS.map((tool) => (
          <Link
            key={tool.route}
            to={tool.route}
            className="inline-flex h-11 flex-shrink-0 items-center rounded-full border border-[#111814]/12 bg-[#ffffff] px-4 text-[14px] font-semibold text-[#111814] transition hover:border-[#047857]/50 hover:text-[#047857] dark:border-[#eef1ec]/12 dark:bg-[#111a16] dark:text-[#eef1ec] dark:hover:border-[#34d399]/50 dark:hover:text-[#34d399]"
          >
            {tool.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
