import { useState } from "react";
import PlanPlayer from "@/components/plan/PlanPlayer";
import { Headline, Pills, Stat, Strong } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import SipColumns from "@/components/sip/SipColumns";
import { Real } from "@/components/sip/SipStage";
import { sipYears } from "@/services/calculators/sip";
import Stairs from "./Stairs";
import { RAISES, START } from "./colors";

const VIEWS = [
  { id: "stairs", label: "What you pay" },
  { id: "worth", label: "What it's worth" },
  { id: "real", label: "Real markets" },
];

function Steady({ view, plan, years, rate, today, inflation, skipped, fmt }) {
  const [at, setAt] = useState(null);
  const shown = Math.min(years, at ?? years);
  const year = Math.max(1, Math.ceil(shown));
  const { amounts, flat, raises } = plan;
  const ends = sipYears(plan.rows);
  const flatEnds = sipYears(flat.rows);
  const every = years <= 10 ? 1 : years <= 20 ? 2 : 5;
  const raised = raises.invested > 0.5;
  const stairs = view === "stairs";
  return (
    <>
      <Headline title={`In ${years} ${years === 1 ? "year" : "years"}, your SIP grows to`} value={fmt(plan.value)}>
        {raised ? (
          <>
            Without the raises it would be <Strong>{fmt(flat.value)}</Strong>. To match it with a SIP that never changes, you&apos;d need{" "}
            <Strong>{fmt(plan.sameAsFlat)} a month</Strong> from day one.
          </>
        ) : (
          "There are no raises in this plan yet, so it's the same as a flat SIP."
        )}{" "}
        With prices rising {inflation}% a year, it would buy what <Strong>{fmt(today)}</Strong> buys today.
      </Headline>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Stat label="Starting SIP becomes" value={fmt(flat.value)} color={START} />
        <Stat label="Raises become" value={fmt(raises.value)} color={RAISES} />
        <Stat label="You put in" value={fmt(plan.invested)} />
        <Stat label={plan.value < plan.invested ? "Loss" : "Growth"} value={fmt(Math.abs(plan.value - plan.invested))} />
      </div>
      <div className="mt-6">
        {stairs ? (
          <Stairs
            amounts={amounts}
            at={shown}
            skipped={skipped}
            first={fmt(amounts[0])}
            last={fmt(amounts.at(-1))}
            label={`Your monthly SIP as stairs, one step a year: ${fmt(amounts[0])} in year 1, ${fmt(amounts.at(-1))} in year ${years}.`}
          />
        ) : (
          <SipColumns
            columns={ends.map((y, i) => ({ key: y.year, invested: flatEnds[i].value, value: y.value, tick: y.year === 1 || (y.year % every === 0 && y.year > 2) || every === 1 ? y.year : null }))}
            at={shown}
            top={RAISES}
            label={`What your SIP is worth at the end of each year at ${rate}% a year. After year ${years}: ${fmt(flat.value)} from the starting SIP and ${fmt(raises.value)} from the raises.`}
          />
        )}
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        {stairs
          ? "Each step is a year, as high as that year's monthly SIP. Green is where you started, blue is the raises."
          : `Each column is what you have at the end of a year, if every year returned ${rate}%. No real market does that.`}
      </p>
      <PlanPlayer
        months={years}
        at={shown}
        setAt={setAt}
        when={shown === 0 ? "Today" : `Year ${year}`}
        status={stairs ? `${fmt(amounts[year - 1])} a month` : fmt(shown === 0 ? 0 : ends[year - 1].value)}
      />
    </>
  );
}

/** The stepped-up SIP in 3D: what is paid, what it's worth, and real markets. */
export default function StepStage({ history, ...props }) {
  const [view, setView] = useState("stairs");
  const { plan, years, rate, fmt } = props;
  return (
    <section aria-label="Your step-up SIP" className={stage}>
      <Pills className="mb-5" options={VIEWS} value={view} onChange={setView} label="What to show" />
      {!(plan.invested > 0) ? (
        <Headline title="Your step-up SIP" value={fmt(0)}>
          Enter a monthly amount to start.
        </Headline>
      ) : view === "real" ? (
        <Real key={years} plan={plan} history={history} years={years} rate={rate} fmt={fmt} />
      ) : (
        <Steady view={view} {...props} />
      )}
    </section>
  );
}
