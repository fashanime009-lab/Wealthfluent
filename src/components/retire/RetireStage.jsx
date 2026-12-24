import { useState } from "react";
import PlanPlayer from "@/components/plan/PlanPlayer";
import { Headline, Pills, Stat, Strong } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import { retireInHistory } from "@/services/calculators/retire";
import RetireColumns from "./RetireColumns";

const SAVING = "#1fae7c";
const SPENDING = "#e9ad2c";
const RAN_OUT = "#dc5a45";
const RED_TEXT = "#ff9c8a";

const VIEWS = [
  { id: "plan", label: "Your plan" },
  { id: "real", label: "Real markets" },
];
const MIXES = [
  { id: 25, label: "25%" },
  { id: 50, label: "50%" },
  { id: 75, label: "75%" },
];
const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

function Plan({ plan, inputs, fmt }) {
  const [at, setAt] = useState(null);
  const { rows, from } = plan;
  const { lastAge, spending, inflation } = inputs;
  const shown = Math.min(rows.length, at ?? rows.length);
  const now = rows[Math.max(0, Math.ceil(shown) - 1)];
  const every = rows.length > 45 ? 10 : 5;
  const outAt = Math.floor(plan.lastsUntil + 1e-9);
  const nothing = plan.corpus <= 0 && !plan.lasts;
  return (
    <>
      {plan.lasts ? (
        <Headline title="Your money lasts" value={`Past ${lastAge}`}>
          You&apos;d still have <Strong>{fmt(rows.at(-1).today)}</Strong> left at {lastAge}, in today&apos;s money, after spending {fmt(spending)} a month from age {from}.
        </Headline>
      ) : nothing ? (
        <Headline title="Nothing to retire on yet" value={fmt(0)}>
          Enter what you&apos;ve saved so far or what you invest each month.
        </Headline>
      ) : (
        <Headline title="Your money runs out when you're" value={outAt} tone={RED_TEXT}>
          That&apos;s <Strong>{count(lastAge - outAt, "year")}</Strong> before {lastAge}, spending {fmt(spending)} a month in today&apos;s money. The changes below would help.
        </Headline>
      )}
      <div className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
        <Stat label={`Your corpus at ${from}`} value={fmt(plan.corpus)} />
        <Stat label="In today's money" value={fmt(plan.corpusToday)} />
        <Stat label={`Corpus you'd need`} value={fmt(plan.needed)} />
      </div>
      {from > inputs.age && plan.corpus > 0 && (
        <p className="mt-3 text-[13.5px] leading-6 text-[#eef1ec]/75">
          You put in <Strong>{fmt(plan.invested)}</Strong> of that. {plan.corpus >= plan.invested ? "Returns are the other" : "Losses take away"} <strong className="font-semibold text-[#f2c14e]">{fmt(Math.abs(plan.corpus - plan.invested))}</strong>.
        </p>
      )}
      <div className="mt-6">
        <RetireColumns
          columns={rows.map((r) => ({ key: r.age, value: r.today, color: r.retired ? SPENDING : SAVING, tick: r.age % every === 0 ? r.age : null }))}
          at={shown}
          label={`Your money at each age up to ${lastAge}, in today's prices. ${fmt(plan.corpusToday)} at ${from}. ${plan.lasts ? `It lasts past ${lastAge}.` : `It runs out at ${outAt}.`}`}
        />
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        Your money at each age, in today&apos;s prices. Green is while you work, gold is after you retire{plan.lasts ? "" : ", red is nothing left"}.
      </p>
      <PlanPlayer
        months={rows.length}
        at={shown}
        setAt={setAt}
        when={shown === 0 ? "Today" : `Age ${now.age}`}
        status={`${fmt(shown === 0 ? inputs.saved : now.today)} in today's money`}
      />
      <p className="mt-4 text-[12.5px] leading-5 text-[#eef1ec]/65">
        By {from}, {fmt(spending)} a month will have become {fmt(plan.spendingThen)}, with prices rising {inflation}% a year. That&apos;s in the numbers above.
      </p>
    </>
  );
}

function Real({ plan, inputs, fmt }) {
  const [shares, setShares] = useState(50);
  const [start, setStart] = useState(null);
  const gap = Math.max(0, inputs.spending - inputs.pension);
  const years = plan.yearsRetired;
  const { runs, lasted } = retireInHistory({ pot: plan.corpusToday, gap, years, shares });
  // Opens on the start year that ran out first.
  const worst = runs.reduce((w, r, i) => (r.months < runs[w].months || (r.months === runs[w].months && r.left < runs[w].left) ? i : w), 0);
  const at = Math.min(runs.length - 1, start ?? worst);
  const picked = Math.round(at);
  const run = runs[picked];
  const outAt = (r) => Math.floor(plan.from + r.months / 12 + 1e-9);
  const share = lasted / runs.length;
  return (
    <>
      <Headline title={runs.length > 1 ? `Retiring in each year from ${runs[0].start} to ${runs.at(-1).start}, your money lasted to ${inputs.lastAge}` : `Retiring in ${runs[0].start}, your money lasted to ${inputs.lastAge}`} value={`${lasted} of ${runs.length} times`} tone={share < 0.5 ? RED_TEXT : undefined}>
        We started your retirement with {fmt(plan.corpusToday)} in today&apos;s money, took out <Strong>{fmt(gap)}</Strong> a month, and raised it with real prices for {count(years, "year")}.
      </Headline>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-[13px] font-semibold text-[#eef1ec]/80">Kept in shares</span>
        <Pills options={MIXES} value={shares} onChange={setShares} label="Share of the money kept in shares" />
      </div>
      <div className="mt-6">
        <RetireColumns
          columns={runs.map((r) => ({ key: r.start, value: Math.max(1, r.months), color: r.lasted ? SPENDING : RAN_OUT, tick: r.start % (runs.length > 40 ? 20 : 10) === 0 ? r.start : null }))}
          picked={picked}
          label={`How long your money lasted for each year you could have retired in, from ${runs[0].start} to ${runs.at(-1).start}. It lasted to ${inputs.lastAge} in ${lasted} of ${runs.length}.`}
        />
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        Each column is one year to retire in, and its height is how long the money lasted. Gold made it to {inputs.lastAge}, red ran out.
      </p>
      {runs.length > 1 && (
        <PlanPlayer
          months={runs.length - 1}
          at={at}
          setAt={setStart}
          when={`Retired in ${run.start}`}
          status={run.lasted ? `${fmt(run.left)} left at ${inputs.lastAge}` : `Ran out at ${outAt(run)}`}
        />
      )}
      <p className="mt-4 text-[12.5px] leading-5 text-[#eef1ec]/65">
        US shares (S&amp;P 500 with dividends), the rest in US government bonds, and US prices, before tax and fees. Yearly figures, spread evenly over each year&apos;s months, with the mix reset every year. Prices have risen faster in some countries, and the past may not repeat.
      </p>
    </>
  );
}

/** A whole life of retirement money in 3D: as planned, or through real markets. */
export default function RetireStage({ plan, inputs, fmt }) {
  const [view, setView] = useState("plan");
  const real = view === "real" && plan.corpus > 0;
  return (
    <section aria-label="Your retirement" className={stage}>
      <Pills className="mb-5" options={VIEWS} value={view} onChange={setView} label="Which returns to use" />
      {real ? <Real key={plan.yearsRetired} plan={plan} inputs={inputs} fmt={fmt} /> : <Plan plan={plan} inputs={inputs} fmt={fmt} />}
    </section>
  );
}
