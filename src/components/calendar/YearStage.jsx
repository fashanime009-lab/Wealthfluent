import { useState } from "react";
import { Headline, Pills, Stat, Strong } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import { monthName } from "@/services/tools/months";
import YearTowers from "./YearTowers";
import { EXTRA, REGULAR } from "./kinds";

const VIEWS = [
  { id: "lands", label: "As the bills land" },
  { id: "spread", label: "If I set money aside" },
];

const list = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

function Words({ sums, view, fmt }) {
  const { heaviest, usual, aside, pay, spread, short } = sums;
  const month = monthName(heaviest.month).split(" ")[0];
  if (heaviest.out === 0) {
    return (
      <Headline title="Your year starts with" value="your bills">
        Add what goes out and when. The months fill up here, and the heavy ones stand out.
      </Headline>
    );
  }
  if (aside.total === 0) {
    return (
      <Headline title="Every month, going out" value={fmt(usual)}>
        No bigger bills on the calendar yet. Add the ones that come once or twice a year, like insurance or school fees.
      </Headline>
    );
  }
  if (view === "spread") {
    const left = pay - spread;
    return (
      <Headline title="Every month costs the same" value={fmt(spread)} tone={pay > 0 && left < 0 ? "#ff8a73" : "#34d399"}>
        That&apos;s your usual <Strong>{fmt(usual)}</Strong> plus <Strong>{fmt(aside.monthly)}</Strong> set aside, and every bigger bill is covered when it comes.
        {pay > 0 && (left >= 0 ? <> It leaves <Strong>{fmt(left)}</Strong> of your monthly income.</> : <> That&apos;s <Strong>{fmt(-left)}</Strong> more than your monthly income, so a bill has to shrink or move.</>)}
      </Headline>
    );
  }
  return (
    <Headline title={`${month} is your heavy month`} value={fmt(heaviest.out)} tone="#f2c14e">
      {usual > 0 && <>Every month you pay <Strong>{fmt(usual)}</Strong>. The rest is bills that don&apos;t come monthly. </>}
      {aside.monthly > 0 ? <>Set aside <Strong>{fmt(aside.monthly)}</Strong> a month from now and they&apos;re all covered.</> : <>What you&apos;ve already put aside covers them.</>}
      {short.length > 0 && <> Without it, more goes out than comes in during <Strong>{list(short.map((m) => monthName(m.month).split(" ")[0]))}</Strong>.</>}
    </Headline>
  );
}

export default function YearStage({ sums, picked, onPick, fmt }) {
  const [view, setView] = useState("lands");
  const { year, aside, usual, heaviest } = sums;
  const canSpread = aside.total > 0;
  const shown = canSpread ? view : "lands";
  const spreading = shown === "spread";
  return (
    <section aria-label="Your next 12 months" className={`mt-6 ${stage}`}>
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-10">
        <div>
          <Words sums={sums} view={shown} fmt={fmt} />
          {canSpread && <Pills options={VIEWS} value={view} onChange={setView} label="Show the year" className="mt-5" />}
          {heaviest.out > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Stat label="Every month" value={fmt(usual)} color={REGULAR} />
              <Stat label={spreading ? "Set aside a month" : "Bigger bills, 12 months"} value={fmt(spreading ? aside.monthly : year.reduce((sum, m) => sum + m.extra, 0))} color={EXTRA} />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <YearTowers year={year} aside={spreading ? aside.monthly : null} picked={picked} onPick={onPick} fmt={fmt} />
          <div className="grid grid-cols-12" role="group" aria-label="Pick a month">
            {year.map((m) => {
              const over = !spreading && m.income > 0 && m.left < -0.5;
              return (
                <button
                  key={m.month}
                  type="button"
                  aria-pressed={m.month === picked}
                  aria-label={`${monthName(m.month)}${over ? ", more going out than coming in" : ""}`}
                  onClick={() => onPick(m.month)}
                  className={`h-11 rounded-lg text-[11px] font-semibold transition sm:text-[13px] ${m.month === picked ? "bg-white/15 text-white" : over ? "text-[#ff8a73] hover:bg-white/10" : "text-[#eef1ec]/75 hover:bg-white/10"}`}
                >
                  {monthName(m.month, "short").slice(0, 3)}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">The ring is what comes in that month. Tap a month to open it.</p>
        </div>
      </div>
    </section>
  );
}
