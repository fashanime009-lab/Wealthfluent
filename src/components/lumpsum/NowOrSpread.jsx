import { useState } from "react";
import PlanPlayer from "@/components/plan/PlanPlayer";
import { Pills, Stat, Strong } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import RetireColumns from "@/components/retire/RetireColumns";
import { GROWTH, PUT_IN } from "@/components/sip/colors";
import { nowOrSpread } from "@/services/calculators/lumpsum";

const LENGTHS = [
  { id: 6, label: "6 months" },
  { id: 12, label: "12 months" },
  { id: 24, label: "2 years" },
  { id: 36, label: "3 years" },
];
const percent = (v) => `${Math.round(Math.abs(v) * 100)}%`;

/** Invest it all today, or a part each month? Tried from every year since 1928. */
export default function NowOrSpread({ amount, fmt }) {
  const [months, setMonths] = useState(12);
  const [start, setStart] = useState(null);
  const { runs, ahead, gainWhenAhead, lossWhenBehind } = nowOrSpread({ amount, months });
  const worst = runs.reduce((w, r, i) => (r.gap < runs[w].gap ? i : w), 0);
  const at = Math.min(runs.length - 1, start ?? worst);
  const picked = Math.round(at);
  const run = runs[picked];
  const length = LENGTHS.find((l) => l.id === months).label;
  return (
    <section aria-labelledby="now-or-spread" className={`${stage} grid grid-cols-1 items-center gap-7 lg:grid-cols-2 lg:gap-10`}>
      <div>
        <h2 id="now-or-spread" className="font-display text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#eef1ec] sm:text-[32px]">
          All at once, or bit by bit?
        </h2>
        <p className="mt-2 text-[14.5px] leading-6 text-[#eef1ec]/75">Spreading it out can mean a systematic transfer plan (STP), or simply a part of it each month.</p>
        <p className="mt-5 text-[13px] font-semibold text-[#eef1ec]/80">Spread it over</p>
        <Pills className="mt-2" options={LENGTHS} value={months} onChange={setMonths} label="How long to spread it over" />
        <div aria-live="polite" className="mt-6">
          <p className="font-display text-[17px] font-bold text-[#eef1ec]">All at once came out ahead</p>
          <p className="font-display mt-1 text-[40px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-[#34d399] sm:text-[48px]">
            {ahead} of {runs.length} times
          </p>
          <p className="mt-3 text-[14.5px] leading-6 text-[#eef1ec]/80">
            So the odds have favoured not waiting. But spreading is a kind of insurance: starting in {runs[worst].start}, all at once ended <Strong>{percent(runs[worst].gap)}</Strong> behind.
          </p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
          <Stat label="When all at once won" value={`${percent(gainWhenAhead)} ahead on average`} color={GROWTH} />
          <Stat label="When spreading won" value={`${percent(lossWhenBehind)} behind on average`} color={PUT_IN} />
        </div>
      </div>
      <div>
        <RetireColumns
          columns={runs.map((r) => ({ key: r.start, value: Math.max(0.0015, Math.abs(r.gap)) * 1000, color: r.gap > 0 ? GROWTH : PUT_IN, tick: r.start % 20 === 0 ? r.start : null }))}
          picked={picked}
          label={`All at once against spreading over ${length}, for each start year from ${runs[0].start} to ${runs.at(-1).start}. All at once was ahead in ${ahead} of ${runs.length}.`}
        />
        <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">Each column is one start year. Gold: all at once won. Green: spreading won. Taller means by more.</p>
        <PlanPlayer
          months={runs.length - 1}
          at={at}
          setAt={setStart}
          when={`Started in ${run.start}`}
          status={`All at once ${percent(run.gap)} ${run.gap > 0 ? "ahead" : "behind"}`}
        />
        <p className="mt-3 text-[13.5px] leading-6 text-[#eef1ec]/80">
          After {length}, <Strong>{fmt(run.now)}</Strong> all at once against <Strong>{fmt(run.spread)}</Strong> bit by bit.
        </p>
        <p className="mt-3 text-[12.5px] leading-5 text-[#eef1ec]/65">
          US shares with dividends. Money still waiting earned the US Treasury bill rate. Only yearly figures are used, so falls and recoveries inside one year don&apos;t show. Before tax and fees, and the past may not repeat.
        </p>
      </div>
    </section>
  );
}
