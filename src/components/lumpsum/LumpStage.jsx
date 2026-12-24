import { useState } from "react";
import PlanPlayer from "@/components/plan/PlanPlayer";
import { Headline, Pills, Stat, Strong } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import SipColumns from "@/components/sip/SipColumns";
import { GROWTH, LOSS, PUT_IN } from "@/components/sip/colors";
import { copies, lumpInHistory } from "@/services/calculators/lumpsum";
import LumpBlocks from "./LumpBlocks";

const VIEWS = [
  { id: "steady", label: "Steady return" },
  { id: "real", label: "Real markets" },
];
const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const times = (v) => (v >= 100 ? Math.round(v).toLocaleString("en-US") : v.toFixed(1));

function Steady({ amount, value, rate, years, today, inflation, fmt }) {
  const [at, setAt] = useState(null);
  const shown = Math.min(years, at ?? years);
  const ratio = value / amount;
  const { each } = copies(Math.max(1, ratio));
  const nowTimes = ratio ** (shown / years);
  const growth = value - amount;
  return (
    <>
      <Headline title={`In ${count(years, "year")}, it becomes`} value={fmt(value)}>
        {ratio >= 1.05 ? (
          <>
            That&apos;s <Strong>{times(ratio)} times</Strong> what you put in.
          </>
        ) : growth < 0 ? (
          <>
            That&apos;s <Strong>{fmt(-growth)} less</Strong> than you put in.
          </>
        ) : (
          "That's about what you put in."
        )}{" "}
        With prices rising {inflation}% a year, it would buy what <Strong>{fmt(today)}</Strong> buys today.
      </Headline>
      <div className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
        <Stat label="You put in" value={fmt(amount)} color={PUT_IN} />
        <Stat label={growth < 0 ? "Loss" : "Growth"} value={fmt(Math.abs(growth))} color={growth < 0 ? LOSS : GROWTH} />
      </div>
      <div className="mt-5">
        <LumpBlocks
          blocks={nowTimes / each}
          most={Math.max(1, ratio) / each}
          mine={1 / each}
          label={`Your money after ${count(Math.round(shown), "year")}: ${times(nowTimes)} times the ${fmt(amount)} you put in.`}
        />
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        Each block is {fmt(amount * each)}.{" "}
        {each > 1 ? "Your own money is only a sliver at the bottom of the first one. The gold is growth." : ratio >= 1 ? "Green is your money, gold is what growth added." : "Green is your money, and it shrinks at this return."}
      </p>
      <PlanPlayer months={years} at={shown} setAt={setAt} when={shown === 0 ? "Today" : `Year ${Math.max(1, Math.round(shown))}`} status={fmt(amount * nowTimes)} />
      <p className="mt-4 text-[12.5px] leading-5 text-[#eef1ec]/65">This assumes every year returns {rate}%. No real market does that.</p>
    </>
  );
}

function Real({ amount, value, rate, years, fmt }) {
  const [start, setStart] = useState(null);
  const { runs, worst, middle, best } = lumpInHistory({ amount, years });
  const worstAt = runs.findIndex((r) => r.value === worst);
  const at = Math.min(runs.length - 1, start ?? worstAt);
  const picked = Math.round(at);
  const run = runs[picked];
  const lost = runs.filter((r) => r.value < amount).length;
  const poorer = runs.filter((r) => r.real < amount).length;
  const none = (n) => (n === 0 ? "none" : n);
  return (
    <>
      <Headline title={`In real markets, the middle result after ${count(years, "year")} was`} value={fmt(middle)}>
        We invested your money at the start of each year from {runs[0].start} to {runs.at(-1).start}. Of those {runs.length} starts, <Strong>{none(lost)}</Strong> ended with less than you put in, and{" "}
        <Strong>{none(poorer)}</Strong> bought less than at the start once prices had risen.
      </Headline>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Stat label="Worst" value={fmt(worst)} />
        <Stat label="Best" value={fmt(best)} />
      </div>
      <div className="mt-6">
        <SipColumns
          columns={runs.map((r) => ({ key: r.start, invested: r.invested, value: r.value, tick: r.start % 20 === 0 ? r.start : null }))}
          picked={picked}
          line={value}
          label={`${fmt(amount)} invested in each year from ${runs[0].start} to ${runs.at(-1).start}. Worst ${fmt(worst)}, middle ${fmt(middle)}, best ${fmt(best)}.`}
        />
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        Each column is one start year. The dashed line is a steady {rate}%.{lost > 0 && " Red ones ended below what was put in."}
      </p>
      {runs.length > 1 && (
        <PlanPlayer months={runs.length - 1} at={at} setAt={setStart} when={run.start === run.end ? `During ${run.start}` : `${run.start} to ${run.end}`} status={`became ${fmt(run.value)}`} />
      )}
      <p className="mt-4 text-[12.5px] leading-5 text-[#eef1ec]/65">
        US shares (S&amp;P 500 with dividends) in dollars, with US prices, before tax and fund fees. Other markets have done better and worse, and the past may not repeat.
      </p>
    </>
  );
}

/** One amount in 3D: at a steady return, or through real markets. */
export default function LumpStage(props) {
  const [view, setView] = useState("steady");
  return (
    <section aria-label="Your investment" className={stage}>
      <Pills className="mb-5" options={VIEWS} value={view} onChange={setView} label="Which returns to use" />
      {!(props.amount > 0) ? (
        <Headline title="Your investment" value={props.fmt(0)}>
          Enter an amount to start.
        </Headline>
      ) : view === "real" ? (
        <Real key={props.years} {...props} />
      ) : (
        <Steady {...props} />
      )}
    </section>
  );
}
