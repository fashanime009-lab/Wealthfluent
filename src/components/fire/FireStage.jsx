import { useState } from "react";
import PlanPlayer from "@/components/plan/PlanPlayer";
import { Headline, Pills, Stat, Strong } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import RetireColumns from "@/components/retire/RetireColumns";
import { fireInHistory, freeDays, freedomScore } from "@/services/calculators/fire";
import FreeDays from "./FreeDays";

const REACHED = "#e9ad2c";
const MISSED = "#dc5a45";
const RED_TEXT = "#ff9c8a";
const VIEWS = [
  { id: "plan", label: "Your plan" },
  { id: "real", label: "Real markets" },
];
const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
// Rounded down, so 30 is only ever shown once it's really all 30.
const oneDecimal = (v) => Math.floor(v * 10 + 1e-9) / 10;
const daysText = (share) => {
  const d = oneDecimal(freeDays(share));
  return `${d} ${d === 1 ? "day" : "days"}`;
};

function Plan({ path, freeAt, target, fmt }) {
  const [at, setAt] = useState(null);
  const now = path[0];
  // Runs to the later of the target age and the day work becomes optional.
  const last = Math.max(1, target.year, (freeAt ?? path.at(-1).age) - now.age);
  const shown = Math.min(last, at ?? target.year);
  const lower = path[Math.floor(shown)];
  const upper = path[Math.min(path.length - 1, Math.ceil(shown))];
  const share = lower.share + (upper.share - lower.share) * (shown - lower.year);
  const year = path[Math.round(shown)];
  const sentence =
    freeAt === null
      ? "At this pace your money doesn't catch up with your spending within 60 years. The changes below would help."
      : freeAt === now.age
        ? "Your money already pays for every day of the month."
        : freeAt <= target.age
          ? `That's ${freeAt === target.age ? "right on your target" : `${count(target.age - freeAt, "year")} before your target`} of ${target.age}.`
          : `That's ${count(freeAt - target.age, "year")} after your target of ${target.age}.`;
  return (
    <>
      <Headline title="Work becomes optional" value={freeAt === null ? "Not on this plan" : freeAt === now.age ? "Now" : `At ${freeAt}`} tone={freeAt === null ? RED_TEXT : undefined}>
        {sentence} {freeAt !== now.age && <>Today your savings pay for <Strong>{daysText(now.share)}</Strong> of every month.</>}
      </Headline>
      <div className="mt-6">
        <FreeDays days={freeDays(share)} label={`A month of 30 days at age ${year.age}: your money pays for ${daysText(share)}.`} />
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        One month of your life. Your money pays for the gold days; you still work for the green ones.
      </p>
      <PlanPlayer months={last} at={shown} setAt={setAt} when={shown === 0 ? "Today" : `Age ${year.age}`} status={`${daysText(share)} of 30`} />
      <div className="mt-5 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
        <Stat label="FIRE number today" value={fmt(now.target)} />
        <Stat label={`FIRE number at ${target.age}`} value={fmt(target.target)} />
        <Stat label={`You'd have at ${target.age}`} value={fmt(target.wealth)} />
        <Stat label={`Freedom score at ${target.age}`} value={`${freedomScore(target.share)}%`} />
      </div>
    </>
  );
}

function Real({ inputs, freeAt }) {
  const [start, setStart] = useState(null);
  const { runs, within, reached, quickest, middle } = fireInHistory(inputs);
  const age = inputs.currentAge;
  // Opens on the start year that took longest.
  const slowest = runs.reduce((w, r, i) => ((r.took ?? Infinity) > (runs[w].took ?? Infinity) ? i : w), 0);
  const at = Math.min(runs.length - 1, start ?? slowest);
  const picked = Math.round(at);
  const run = runs[picked];
  const longest = runs[slowest].took;
  return (
    <>
      <Headline title="In real markets, the middle result was" value={middle === null ? `Not by ${age + within}` : middle === 0 ? "Now" : `At ${age + middle}`} tone={middle === null ? RED_TEXT : undefined}>
        {longest !== 0 && <>We started your plan in each year from {runs[0].start} to {runs.at(-1).start}. </>}
        {longest === 0 ? (
          "Your money already covers your spending, so there's nothing to wait for."
        ) : quickest === null ? (
          <>None got there within {within} years.</>
        ) : (
          <>
            The luckiest start got there at <Strong>{age + quickest}</Strong>,{" "}
            {longest === null ? (
              <>
                and <Strong>{runs.length - reached} of {runs.length}</Strong> weren&apos;t there after {within} years.
              </>
            ) : (
              <>
                the unluckiest at <Strong>{age + longest}</Strong>.
              </>
            )}
          </>
        )}{" "}
        {freeAt !== null && longest !== 0 && `At your steady return it's ${freeAt}.`}
      </Headline>
      <div className="mt-6">
        <RetireColumns
          columns={runs.map((r) => ({ key: r.start, value: Math.max(1, r.took ?? within), color: r.took === null ? MISSED : REACHED, tick: r.start % 20 === 0 ? r.start : null }))}
          picked={picked}
          label={`Years needed to reach financial independence for each start year from ${runs[0].start} to ${runs.at(-1).start}. ${reached} of ${runs.length} got there within ${within} years.`}
        />
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        Each column is one start year, and shorter is better: its height is how many years it took.
        {reached < runs.length && ` Red ones weren't there after ${within}.`}
      </p>
      <PlanPlayer months={runs.length - 1} at={at} setAt={setStart} when={`Started in ${run.start}`} status={run.took === null ? `Not after ${within} years` : `${count(run.took, "year")}, free at ${age + run.took}`} />
      <p className="mt-4 text-[12.5px] leading-5 text-[#eef1ec]/65">
        All in US shares (S&amp;P 500 with dividends), with your spending rising with real US prices, before tax and fees. US prices rose about 3% a year on average, and your plan assumes {inputs.inflationRate}%, so the two views can differ a lot. Yearly figures, spread evenly over each year&apos;s months. Shares have done better than most savings mixes, other countries have differed, and the past may not repeat.
      </p>
    </>
  );
}

/** Days of the month the visitor's money pays for, or the plan in real markets. */
export default function FireStage({ inputs, path, freeAt, target, fmt }) {
  const [view, setView] = useState("plan");
  return (
    <section aria-label="Your path to financial independence" className={stage}>
      <Pills className="mb-5" options={VIEWS} value={view} onChange={setView} label="Which returns to use" />
      {view === "real" ? <Real inputs={inputs} freeAt={freeAt} /> : <Plan path={path} freeAt={freeAt} target={target} fmt={fmt} />}
    </section>
  );
}
