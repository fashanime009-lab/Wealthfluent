import { Link } from "react-router-dom";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";
import { HOME_FAQ_ITEMS } from "@/data/homeFaq";

export default function HomeFAQ() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-16 pt-4 sm:px-8 sm:pb-20 lg:px-12">
      <div className="grid gap-6 rounded-3xl border border-[#111814]/10 bg-[#ffffff] p-6 dark:border-[#eef1ec]/10 dark:bg-[#0f1714] sm:p-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14">
        <div>
          <span className="inline-block rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]">
            FAQ
          </span>
          <p className="mt-4 max-w-[34ch] text-[14.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
            Straight answers about how FINAIW works, where the numbers come from, and what happens to your data.
          </p>
          <Link
            to="/help"
            className="mt-5 inline-block text-[13.5px] font-semibold text-[#111814] underline decoration-[#111814]/25 underline-offset-4 dark:text-[#eef1ec] dark:decoration-[#eef1ec]/25"
          >
            More in the help centre
          </Link>
        </div>
        <VerdictFAQ items={HOME_FAQ_ITEMS} />
      </div>
    </section>
  );
}
