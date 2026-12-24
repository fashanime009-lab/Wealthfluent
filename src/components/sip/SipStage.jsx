import { useState } from "react";
import PlanPlayer from "@/components/plan/PlanPlayer";
import { stage } from "@/components/plan/styles";
import { sipYears } from "@/services/calculators/sip";
import SipColumns from "./SipColumns";
import { GROWTH, LOSS, PUT_IN } from "./colors";

const VIEWS = [
  { id: "steady", label: "Steady return" },
  { id: "real", label: "Real markets" },
];

function Stat({ label, value, color }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
      <p className="flex items-center gap-1.5 text-[12px] text-[#eef1ec]/65">
        {color && <span className="h-2 w-2 flex-none rounded-[2px]" style={{ backgroundColor: color }} />}
        {label}
      </p>
      <p className="font-mono-tech mt-1 break-words text-[15px] font-semibold tabular-nums text-[#eef1ec]">{value}</p>
    </div>
  );
}

const Strong = ({ children }) => <strong className="font-semibold text-[#eef1ec]">{children}</strong>;

function Headline({ title, value, children }) {
  return (
    <div aria-live="polite">
      <p className="font-display text-[17px] font-bold text-[#eef1ec]">{title}</p>
      <p className="font-display mt-1 break-words text-[40px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-[#34d399] sm:text-[52px]">{value}</p>
      <p className="mt-3 text-[14.5px] leading-6 text-[#eef1ec]/80">{children}</p>
    </div>
  );
}

function Steady({ plan, years, rate, today, inflation, fmt }) {
  const [at, setAt] = useState(null);
  const perYear = sipYears(plan.rows);
  const shown = Math.min(years, at ?? years);
  const now = perYear[Math.max(0, Math.ceil(shown) - 1)];
  const growth = plan.value - plan.invested;
  const every = years <= 10 ? 1 : years <= 20 ? 2 : 5;
  return (
    <>
      <Headline title={`In ${years} ${years === 1 ? "year" : "years"}, your SIP grows to`} value={fmt(plan.value)}>
        {plan.invested <= 0 ? (
          "Enter a monthly amount to start."
        ) : (
          <>
            {growth > 0 ? (
              <>
                Growth is <strong className="font-semibold text-[#f2c14e]">{Math.round((growth / plan.value) * 100)}%</strong> of it.{" "}
              </>
            ) : null}
            With prices rising {inflation}% a year, it would buy what <Strong>{fmt(today)}</Strong> buys today.
          </>
        )}
      </Headline>
      <div className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
        <Stat label="You put in" value={fmt(plan.invested)} color={PUT_IN} />
        <Stat label={growth < 0 ? "Loss" : "Growth"} value={fmt(Math.abs(growth))} color={growth < 0 ? LOSS : GROWTH} />
      </div>
      {plan.invested > 0 && (
        <>
          <div className="mt-6">
            <SipColumns
              columns={perYear.map((y) => ({ key: y.year, invested: y.invested, value: y.value, tick: y.year === 1 || (y.year % every === 0 && y.year > 2) || every === 1 ? y.year : null }))}
              at={shown}
              label={`Your SIP at the end of each year at ${rate}% a year. After year ${years}: ${fmt(plan.invested)} put in, worth ${fmt(plan.value)}.`}
            />
          </div>
          <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
            Each column is what you have at the end of a year, if every year returned {rate}%. No real market does that.
          </p>
          <PlanPlayer months={years} at={shown} setAt={setAt} when={shown === 0 ? "Today" : `Year ${now.year}`} status={fmt(shown === 0 ? 0 : now.value)} />
        </>
      )}
    </>
  );
}

function Real({ plan, history, years, rate, fmt }) {
  const { runs, worst, middle, best } = history;
  // The start year being looked at. Opens on the worst one.
  const [start, setStart] = useState(null);
  const worstAt = runs.findIndex((r) => r.value === worst);
  const at = Math.min(runs.length - 1, start ?? worstAt);
  const picked = Math.round(at);
  const run = runs[picked];
  const ahead = runs.filter((r) => r.value >= plan.value).length;
  const lost = runs.filter((r) => r.value < r.invested).length;
  return (
    <>
      <Headline title={`In real markets, the middle result after ${years} ${years === 1 ? "year" : "years"} was`} value={fmt(middle)}>
        We ran your SIP from every start year since {runs[0].start}. <Strong>{ahead} of {runs.length}</Strong> ended with at least the {fmt(plan.value)} you&apos;d get at a steady {rate}%, and{" "}
        <Strong>{lost === 0 ? "none" : lost}</Strong> ended with less than was put in.
      </Headline>
      <div className="mt-4 grid grid-cols-2 gap-2.5 min-[420px]:grid-cols-3 [&>:first-child]:col-span-2 min-[420px]:[&>:first-child]:col-span-1">
        <Stat label="You put in" value={fmt(plan.invested)} color={PUT_IN} />
        <Stat label="Worst" value={fmt(worst)} />
        <Stat label="Best" value={fmt(best)} />
      </div>
      <div className="mt-6">
        <SipColumns
          columns={runs.map((r) => ({ key: r.start, invested: r.invested, value: r.value, tick: r.start % 20 === 0 ? r.start : null }))}
          picked={picked}
          line={plan.value}
          label={`Your SIP started in each year from ${runs[0].start} to ${runs[runs.length - 1].start}. Worst ${fmt(worst)}, middle ${fmt(middle)}, best ${fmt(best)}.`}
        />
      </div>
      <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
        Each column is one start year. The dashed line is a steady {rate}%.
        {lost > 0 && " Red ones ended below what was put in."}
      </p>
      <PlanPlayer
        months={runs.length - 1}
        at={at}
        setAt={setStart}
        when={run.start === run.end ? `During ${run.start}` : `${run.start} to ${run.end}`}
        status={`${fmt(run.invested)} became ${fmt(run.value)}`}
      />
      <p className="mt-4 text-[12.5px] leading-5 text-[#eef1ec]/65">
        US shares (S&amp;P 500 with dividends) in dollars, before inflation, tax and fund fees. Yearly returns, spread evenly over each year&apos;s months. Other markets have done better and worse, and the past may not repeat.
      </p>
    </>
  );
}

/** The visitor's SIP in 3D: at a steady return, or through real markets. */
export default function SipStage({ plan, history, years, rate, today, inflation, fmt }) {
  const [view, setView] = useState("steady");
  const real = view === "real" && plan.invested > 0;
  return (
    <section aria-label="Your SIP" className={stage}>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Which returns to use">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={v.id === view}
            onClick={() => setView(v.id)}
            className={`h-9 rounded-full px-3.5 text-[12.5px] font-semibold transition ${v.id === view ? "bg-[#eef1ec] text-[#0b1210]" : "bg-white/10 text-[#eef1ec]/85 hover:bg-white/20"}`}
          >
            {v.label}
          </button>
        ))}
      </div>
      {real ? (
        <Real key={years} plan={plan} history={history} years={years} rate={rate} fmt={fmt} />
      ) : (
        <Steady plan={plan} years={years} rate={rate} today={today} inflation={inflation} fmt={fmt} />
      )}
    </section>
  );
}
