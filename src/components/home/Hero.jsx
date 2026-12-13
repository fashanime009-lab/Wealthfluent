import { useState } from "react";
import { Link } from "react-router-dom";
import { TOTAL_CALCULATORS } from "@/data/calculators";
import ProofStrip from "./ProofStrip";
import WhereDoIStand from "./WhereDoIStand";
import WealthSkyline from "./WealthSkyline";

// The home page leads with one question, "where do you stand?", and the
// tool that answers it. Search Console showed the comparison tools (net
// worth rank, income rank, financial age) are what people click FINAIW for;
// the general calculators sit lower on the page. On wide screens a 3D
// skyline of the world's adults sits beside the headline, with a pin on
// the visitor's own column that follows the sliders below.
const primaryBtn =
  "inline-flex h-12 items-center rounded-xl bg-[#047857] px-6 text-[14px] font-semibold text-white transition hover:bg-[#065f46]";
const secondaryLink =
  "text-[14px] font-semibold text-[#111814] underline decoration-[#111814]/25 underline-offset-4 dark:text-[#eef1ec] dark:decoration-[#eef1ec]/25";

export default function Hero() {
  const [percentile, setPercentile] = useState(null);

  return (
    <section className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(820px_460px_at_76%_16%,#dfeee4_0%,transparent_100%)] dark:bg-[radial-gradient(820px_460px_at_76%_16%,#13241d_0%,transparent_100%)]"
      />
      <div className="relative mx-auto max-w-[1240px] px-5 pb-8 pt-8 sm:px-8 sm:pb-16 sm:pt-12 lg:px-12 lg:pt-14">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]">
              Free · any currency · no sign-up
            </span>
            <h1 className="font-display mt-4 text-[34px] font-extrabold leading-[1.04] tracking-[-0.03em] text-[#111814] dark:text-[#eef1ec] sm:text-[54px]">
              Where do you stand <span className="text-[#047857] dark:text-[#34d399]">with money?</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
              See how you rank against every adult in the world, your financial age, and what to fix first. Your
              numbers never leave your device.
            </p>
            <div className="mt-7 hidden flex-wrap items-center gap-6 lg:flex">
              <Link to="/calculators" className={primaryBtn}>
                Explore all {TOTAL_CALCULATORS} calculators
              </Link>
              <Link to="/verdict" className={secondaryLink}>
                Get a verdict instead
              </Link>
            </div>
          </div>

          <WealthSkyline percentile={percentile} />
        </div>

        <div className="mt-6 lg:-mt-2">
          <WhereDoIStand onPercentile={setPercentile} />
        </div>

        {/* On phones the buttons come after the tool. */}
        <div className="mt-6 flex flex-wrap items-center gap-6 lg:hidden">
          <Link to="/calculators" className={primaryBtn}>
            Explore all {TOTAL_CALCULATORS} calculators
          </Link>
          <Link to="/verdict" className={secondaryLink}>
            Get a verdict instead
          </Link>
        </div>
        <ProofStrip />
      </div>
    </section>
  );
}
