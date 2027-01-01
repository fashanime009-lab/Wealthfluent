import { useState } from "react";
import PlanPlayer from "@/components/plan/PlanPlayer";
import { Headline, Pills, Stat, Strong } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import SipColumns from "@/components/sip/SipColumns";
import { buysIn, costIn, pricesInHistory, rateFor, yearsToDouble } from "@/services/calculators/inflation";
import { copies } from "@/services/calculators/lumpsum";
import { NoteShrink, NoteStack } from "./Notes";

const VIEWS = [
  { id: "cost", label: "What it will cost" },
  { id: "buys", label: "What it will buy" },
  { id: "real", label: "Real prices" },
];
const inYears = (n) => `${n} year${n === 1 ? "" : "s"}`;
const one = (v) => Number(v.toFixed(1));
const times = (v) => `${v >= 100 ? Math.round(v).toLocaleString("en-US") : one(v)} times`;
const span = (r) => (r.start === r.end ? r.start : `${r.start} to ${r.end}`);

function Steady({ view, amount, rate, years, symbol, fmt }) {
  const [at, setAt] = useState(null);
  const shown = Math.min(years, at ?? years);
  const cost = costIn({ amount, rate, years });
  const buys = buysIn({ amount, rate, years });
  const double = yearsToDouble(rate);
  const costly = view === "cost";
  const grown = costIn({ amount: 1, rate, years: shown });
  const { each, blocks } = copies(Math.max(1, cost / amount), 40);
  return (
    <>
      <Headline title={costly ? `In ${inYears(years)}, what costs ${fmt(amount)} today will cost` : `In ${inYears(years)}, ${fmt(amount)} will only buy what`} value={fmt(costly ? cost : buys)} tone={costly ? "#f2c14e" : "#34d399"}>
        {costly ? (
          <>
            {cost / amount >= 1.1 ? (
              <>
                That&apos;s <Strong>{times(cost / amount)}</Strong> as much.
              </>
            ) : (
              <>
                That&apos;s <Strong>{fmt(cost - amount)}</Strong> more.
              </>
            )}{" "}
            At {rate}% a year, prices double about every <Strong>{one(double)} years</Strong>.
          </>
        ) : (
          <>
            buys today. Kept as cash, it loses <Strong>{Math.round((1 - buys / amount) * 100)}%</Strong> of what it can buy, without a single note going missing.
          </>
        )}
      </Headline>
      <div className="mt-5">
        {costly ? (
          <NoteStack notes={grown / each} each={each} symbol={symbol} label={`${times(cost / amount)} as many notes as today: ${fmt(cost)} instead of ${fmt(amount)}.`} />
        ) : (
          <NoteShrink share={1 / grown} symbol={symbol} label={`A note shrunk to ${Math.round((buys / amount) * 100)}% of its size: what ${fmt(amount)} still buys after ${inYears(years)}.`} />
        )}
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        {costly
          ? each === 1
            ? `Each note is ${fmt(amount)}. Green is today's price and gold is what gets added.`
            : `Each note is ${fmt(amount * each)}, ${each.toLocaleString("en-US")} times today's price, and it takes ${one(blocks)}.`
          : "The outline is what the money buys today. The note is what it still buys."}
      </p>
      <PlanPlayer months={years} at={shown} setAt={setAt} when={shown === 0 ? "Today" : `Year ${Math.max(1, Math.round(shown))}`} status={fmt(costly ? amount * grown : amount / grown)} />
    </>
  );
}

function Real({ amount, rate, years, fmt }) {
  const { runs, least, middle, most } = pricesInHistory(years);
  const [start, setStart] = useState(null);
  const worst = runs.findIndex((r) => r.times === most);
  const at = Math.min(runs.length - 1, start ?? worst);
  const picked = Math.round(at);
  const run = runs[picked];
  const fell = runs.some((r) => r.times < 0.9999);
  return (
    <>
      <Headline title={`Through ${inYears(years)} of real US prices, ${fmt(amount)} typically became`} value={fmt(amount * middle)} tone="#f2c14e">
        That&apos;s the middle of {runs.length} stretches since {runs[0].start}, like <Strong>{one(rateFor(middle, years))}%</Strong> a year. The fastest was {span(runs[worst])}, at <Strong>{one(rateFor(most, years))}%</Strong>.
      </Headline>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Stat label="Prices rose least" value={fmt(amount * least)} />
        <Stat label="Prices rose most" value={fmt(amount * most)} />
      </div>
      <div className="mt-6">
        <SipColumns
          columns={runs.map((r) => ({ key: r.start, invested: amount, value: amount * r.times, tick: r.start % 20 === 0 ? r.start : null }))}
          picked={picked}
          line={costIn({ amount, rate, years })}
          label={`What ${fmt(amount)} of goods cost ${inYears(years)} later, for each start year from ${runs[0].start} to ${runs.at(-1).start}. Least ${fmt(amount * least)}, middle ${fmt(amount * middle)}, most ${fmt(amount * most)}.`}
        />
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        Each column is one start year: green is the first price, gold is the rise. The dashed line is a steady {rate}%.{fell && " In the red ones, prices fell."}
      </p>
      {runs.length > 1 && <PlanPlayer months={runs.length - 1} at={at} setAt={setStart} when={run.start === run.end ? `During ${run.start}` : span(run)} status={`${fmt(amount * run.times)}, ${one(rateFor(run.times, years))}% a year`} />}
      <p className="mt-4 text-[12.5px] leading-5 text-[#eef1ec]/65">US consumer prices (CPI-U, Bureau of Labor Statistics). Other countries have seen faster and slower rises, and the past may not repeat.</p>
    </>
  );
}

/** What rising prices do to an amount, as banknotes or as real history. */
export default function PriceStage(props) {
  const [view, setView] = useState("cost");
  return (
    <section aria-label="What prices do" className={stage}>
      <Pills className="mb-5" options={VIEWS} value={view} onChange={setView} label="What to show" />
      {!(props.amount > 0) ? (
        <Headline title="What prices do" value={props.fmt(0)}>
          Enter an amount to start.
        </Headline>
      ) : view === "real" ? (
        <Real key={props.years} {...props} />
      ) : (
        <Steady view={view} {...props} />
      )}
    </section>
  );
}
