import { useState } from "react";
import PlanPlayer from "@/components/plan/PlanPlayer";
import { Headline, Pills, Stat, Strong } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import SipColumns from "@/components/sip/SipColumns";
import { goalRows, priceIn } from "@/services/calculators/goalSip";
import GoalTank from "./GoalTank";
import { GROWTH, PUT_IN, SAVED } from "./colors";

const VIEWS = [
  { id: "steady", label: "Steady return" },
  { id: "real", label: "Real markets" },
];
const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

function Steady({ goal, needed, fmt }) {
  const [at, setAt] = useState(null);
  const { years, saved, inflation, rate, price, step } = goal;
  const rows = [{ month: 0, invested: saved, value: saved }, ...goalRows(goal, needed)];
  const end = rows.at(-1);
  const final = priceIn(goal, years * 12);
  const shown = Math.min(years, at ?? years);
  // Between two months while playing.
  const m = shown * 12;
  const [a, b] = [rows[Math.floor(m)], rows[Math.ceil(m)]];
  const mix = (key) => a[key] + (b[key] - a[key]) * (m - Math.floor(m));
  const now = { invested: mix("invested"), value: mix("value"), price: priceIn(goal, m) };
  return (
    <>
      <Headline title={step > 0 ? "In the first year, invest each month" : "To get there, invest each month"} value={fmt(needed)}>
        {inflation > 0 ? (
          <>
            What costs {fmt(price)} today will cost about <Strong>{fmt(final)}</Strong> in {count(years, "year")}, with prices rising {inflation}% a year.
          </>
        ) : (
          <>
            To have <Strong>{fmt(final)}</Strong> in {count(years, "year")}.
          </>
        )}{" "}
        {needed > 0 ? `This is if every year returned ${rate}%. No real market does that.` : `What you've saved gets there on its own, if every year returned ${rate}%.`}
      </Headline>
      <div className={`mt-4 grid grid-cols-2 gap-2.5 ${saved > 0 ? "min-[420px]:grid-cols-3 [&>:first-child]:col-span-2 min-[420px]:[&>:first-child]:col-span-1" : ""}`}>
        {saved > 0 && <Stat label="Saved already" value={fmt(saved)} color={SAVED} />}
        <Stat label="You pay in" value={fmt(end.invested - saved)} color={PUT_IN} />
        <Stat label="Growth" value={fmt(end.value - end.invested)} color={GROWTH} />
      </div>
      <div className="mt-5">
        <GoalTank
          saved={saved}
          paid={now.invested - saved}
          growth={now.value - now.invested}
          price={now.price}
          final={final}
          priceLabel={`Goal ${fmt(now.price)}`}
          today={inflation > 0 ? { price, label: `Today ${fmt(price)}` } : null}
          label={`A tank as tall as your goal of ${fmt(final)}. By year ${years} it holds ${fmt(end.invested)} of your own money and ${fmt(end.value - end.invested)} of growth.`}
        />
      </div>
      <p className="mt-2 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        The tank is your goal.{inflation > 0 ? " The dashed line is its price, which climbs while you save." : ""} Press play to fill it.
      </p>
      <PlanPlayer months={years} at={shown} setAt={setAt} when={shown === 0 ? "Today" : `Year ${Math.max(1, Math.ceil(shown))}`} status={`${fmt(now.value)} saved`} />
    </>
  );
}

function Real({ goal, needed, history, fmt }) {
  const { runs, target, reached } = history;
  const [start, setStart] = useState(null);
  const worstAt = runs.reduce((low, r, i) => (r.value < runs[low].value ? i : low), 0);
  const at = Math.min(runs.length - 1, start ?? worstAt);
  const picked = Math.round(at);
  const run = runs[picked];
  const { years, rate } = goal;
  return (
    <>
      <Headline title={`In real markets, ${fmt(needed)} a month got there in`} value={`${reached} of ${runs.length}`} tone={reached / runs.length >= 0.75 ? "#34d399" : "#f2c14e"}>
        We ran your plan from every start year since {runs[0].start}. {reached === runs.length ? "Every one" : <Strong>{Math.round((reached / runs.length) * 100)}%</Strong>} reached <Strong>{fmt(target)}</Strong> after {count(years, "year")}. A steady {rate}% a year is a guess, and real years go up and down.
      </Headline>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Stat label="Worst" value={fmt(Math.min(...runs.map((r) => r.value)))} />
        <Stat label="Best" value={fmt(Math.max(...runs.map((r) => r.value)))} />
      </div>
      <div className="mt-6">
        <SipColumns
          columns={runs.map((r) => ({ key: r.start, invested: r.invested, value: r.value, tick: r.start % 20 === 0 ? r.start : null }))}
          picked={picked}
          line={target}
          label={`Your plan started in each year from ${runs[0].start} to ${runs.at(-1).start}. It reached ${fmt(target)} in ${reached} of ${runs.length}.`}
        />
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">Each column is one start year. The dashed line is your goal.{runs.some((r) => r.value < r.invested) && " Red ones ended below what was put in."}</p>
      {runs.length > 1 && (
        <PlanPlayer
          months={runs.length - 1}
          at={at}
          setAt={setStart}
          when={run.start === run.end ? `During ${run.start}` : `${run.start} to ${run.end}`}
          status={run.reached ? `${fmt(run.value)}, got there` : `${fmt(target - run.value)} short`}
        />
      )}
      <p className="mt-4 text-[12.5px] leading-5 text-[#eef1ec]/65">
        US shares (S&amp;P 500 with dividends) in dollars, before tax and fund fees. Yearly returns, spread evenly over each year&apos;s months. Other markets have done better and worse, and the past may not repeat.
      </p>
    </>
  );
}

/** The goal in 3D: at a steady return, or through real markets. */
export default function GoalSipStage({ goal, needed, history, fmt }) {
  const [view, setView] = useState("steady");
  return (
    <section aria-label="Your goal" className={stage}>
      <Pills className="mb-5" options={VIEWS} value={view} onChange={setView} label="Which returns to use" />
      {!(goal.price > 0) ? (
        <Headline title="Your goal" value={fmt(0)}>
          Enter what the goal costs to start.
        </Headline>
      ) : view === "real" ? (
        <Real key={goal.years} goal={goal} needed={needed} history={history} fmt={fmt} />
      ) : (
        <Steady goal={goal} needed={needed} fmt={fmt} />
      )}
    </section>
  );
}
