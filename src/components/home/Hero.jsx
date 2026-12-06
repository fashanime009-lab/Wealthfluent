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
    <section className="mx-auto max-w-[1240px] px-5 pb-8 pt-8 sm:px-8 sm:pb-16 sm:pt-12 lg:px-12 lg:pt-16">
      <div className="max-w-[760px]">
        <h1 className="font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec] sm:text-[44px] sm:leading-[1.08]">
          Where do you stand with money?
        </h1>
        <p className="mt-3 max-w-[60ch] text-[15px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65 sm:mt-4">
          See how your net worth and income rank against every adult in the world, your financial age, and three checks
          that matter for your age. Two minutes, any currency, no signup.
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <WhereDoIStand />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-6 sm:mt-8">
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
    </section>
  );
}
