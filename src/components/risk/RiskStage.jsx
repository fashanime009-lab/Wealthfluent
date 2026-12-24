import PlanPlayer from "@/components/plan/PlanPlayer";
import { planColor } from "@/components/plan/colors";
import { ASSETS, ERAS, LEVELS, replay } from "@/services/tools/riskPlan";
import YearBlocks from "./YearBlocks";
import { LIMITS, stage } from "./stage";

const list = (names) => (names.length < 2 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

/** The answer, then the mix taken through a real crash with the visitor's money. */
export default function RiskStage({ result, amount, era, setEra, at, setAt, fmt }) {
  const level = LEVELS[result.final];
  const chosen = ERAS.find((e) => e.id === era);
  const years = replay({ mix: level.mix, amount, from: chosen.from, to: chosen.to });
  const last = years.length - 1;
  // Same height for every mix, so a bolder one visibly swings more.
  const most = Math.max(...LEVELS.flatMap((l) => replay({ mix: l.mix, amount, from: chosen.from, to: chosen.to }).map((y) => y.value)));
  const lowest = years.reduce((low, y) => (y.value < low.value ? y : low));
  const back = years.find((y) => y.year > lowest.year && y.value >= amount);
  const now = years[Math.min(last, Math.round(at))];

  return (
    <section aria-label="Your limit" className={stage}>
      <div aria-live="polite">
        <p className="font-display text-[17px] font-bold text-[#eef1ec]">The most this suggests in shares</p>
        <p className="font-display mt-1 text-[40px] font-extrabold leading-none tracking-[-0.03em] text-[#34d399] sm:text-[52px]">
          {level.mix.shares}%<span className="ml-3 text-[20px] tracking-normal text-[#eef1ec]/70">{level.label}</span>
        </p>
        <p className="mt-3 text-[14.5px] leading-6 text-[#eef1ec]/75">
          {result.decides.length === 3
            ? "All three limits agree on this."
            : `Your limit is ${list(result.decides.map((k) => LIMITS[k].decides))}. ${result.decides.length === 1 ? "The other two would allow more." : "The other one would allow more."}`}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Replay a real period">
        {ERAS.map((e) => (
          <button
            key={e.id}
            type="button"
            aria-pressed={e.id === era}
            onClick={() => setEra(e.id)}
            className={`h-9 rounded-full px-3.5 text-[12.5px] font-semibold transition ${e.id === era ? "bg-[#eef1ec] text-[#0b1210]" : "bg-white/10 text-[#eef1ec]/85 hover:bg-white/20"}`}
          >
            {e.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-[13.5px] leading-6 text-[#eef1ec]/75">
        {chosen.about}{" "}
        {lowest.year < chosen.from
          ? `${fmt(amount)} in this mix never ended a year below where it started.`
          : `${fmt(amount)} in this mix would have fallen to ${fmt(lowest.value)} by the end of ${lowest.year}${back ? ` and been back above the start by the end of ${back.year}.` : ", and not come back in this period."}`}
      </p>

      <div className="mt-4">
        <YearBlocks
          years={years.map((y, i) => ({ ...y, label: i === 0 ? "Start" : `’${String(y.year).slice(2)}`, parts: ASSETS.map((a) => ({ color: a.color, value: y.parts[a.key] })) }))}
          at={at}
          start={amount}
          most={most}
          label={`Your example mix through the ${chosen.label}. ${years.map((y, i) => `${i === 0 ? "Start" : `End of ${y.year}`}: ${fmt(y.value)}`).join(", ")}.`}
        />
      </div>
      <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12.5px] text-[#eef1ec]/80">
        {ASSETS.map((a) => (
          <li key={a.key}>
            <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: planColor(a) }} />
            {a.label} <span className="font-mono-tech font-semibold">{level.mix[a.key]}%</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-center text-[12px] leading-5 text-[#eef1ec]/55">The dashed line is what you put in. Real US returns, before inflation and tax.</p>

      <PlanPlayer
        months={last}
        at={Math.min(last, at)}
        setAt={setAt}
        when={now.year < chosen.from ? "Start" : `End of ${now.year}`}
        status={`${fmt(now.value)}${now.year < chosen.from ? "" : ` (${now.change < 0 ? "−" : "+"}${Math.abs(now.change).toFixed(0)}%)`}`}
      />
    </section>
  );
}
