import { Link } from "react-router-dom";
import { TOTAL_CALCULATORS } from "@/data/calculators";
import ProofStrip from "./ProofStrip";
import WhereDoIStand from "./WhereDoIStand";

// The home page leads with one question, "where do you stand?", and the
// tool that answers it. Search Console showed the comparison tools (net
// worth rank, income rank, financial age) are what people click FINAIW for;
// the general calculators sit lower on the page.
export default function Hero() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-8 pt-8 sm:px-8 sm:pb-16 sm:pt-12 lg:px-12 lg:pt-20">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
        {/* Copy first in the markup so the headline is what a phone shows
            first; on wide screens it sits on the right, as before. */}
        <div className="lg:order-2">
          <h1 className="font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec] sm:max-w-[13ch] sm:text-[40px] sm:leading-[1.1]">
            Where do you stand with money?
          </h1>
          <p className="mt-3 max-w-[46ch] text-[15px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65 sm:mt-5">
            See how you rank against every adult in the world, your financial age, and what to fix first. Any
            currency, no account, and your numbers never leave your device.
          </p>
          <div className="mt-5 hidden flex-wrap items-center gap-6 sm:mt-8 lg:flex">
            <Link
              to="/calculators"
              className="inline-flex h-12 items-center bg-[#047857] px-6 text-[14px] font-semibold text-white transition hover:bg-[#065f46]"
            >
              Explore all {TOTAL_CALCULATORS} calculators
            </Link>
            <Link
              to="/verdict"
              className="text-[14px] font-semibold text-[#111814] underline decoration-[#111814]/25 underline-offset-4 dark:text-[#eef1ec] dark:decoration-[#eef1ec]/25"
            >
              Get a verdict instead
            </Link>
          </div>
          <ProofStrip />
        </div>

        <div className="lg:order-1">
          <WhereDoIStand />
        </div>

        {/* On phones the buttons come after the tool, not between the
            headline and it. */}
        <div className="flex flex-wrap items-center gap-6 lg:hidden">
          <Link
            to="/calculators"
            className="inline-flex h-12 items-center bg-[#047857] px-6 text-[14px] font-semibold text-white transition hover:bg-[#065f46]"
          >
            Explore all {TOTAL_CALCULATORS} calculators
          </Link>
          <Link
            to="/verdict"
            className="text-[14px] font-semibold text-[#111814] underline decoration-[#111814]/25 underline-offset-4 dark:text-[#eef1ec] dark:decoration-[#eef1ec]/25"
          >
            Get a verdict instead
          </Link>
        </div>
      </div>
    </section>
  );
}
