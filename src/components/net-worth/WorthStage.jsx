import { useState } from "react";
import PlanPlayer from "@/components/plan/PlanPlayer";
import { Headline, Stat, Strong } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import TowerAndHole from "./TowerAndHole";
import { DAYS, OWE, SLOW, WEEKS } from "./colors";

const STEPS = 10;

/** The net worth, and what's left standing once every debt is paid. */
export default function WorthStage({ totals, change, fmt }) {
  const [at, setAt] = useState(0);
  const { days, weeks, slow, own, owe, net } = totals;
  const empty = !(own > 0) && !(owe > 0);
  const paid = at / STEPS;
  const moved = Math.min(own, owe) * paid;
  return (
    <section aria-label="Your net worth" className={stage}>
      <Headline title="Your net worth is" value={`${net < 0 ? "−" : ""}${fmt(Math.abs(net))}`} tone={net < 0 ? "#f08a75" : "#34d399"}>
        {empty ? (
          "Add what you own and what you owe to start."
        ) : (
          <>
            {net < 0 ? (
              <>You owe <Strong>{fmt(-net)}</Strong> more than you own. That&apos;s common with an education or home loan. What matters is that it rises.</>
            ) : owe > 0 ? (
              <>It&apos;s what would be left if you paid off everything today.</>
            ) : (
              <>You owe nothing, so all of it is yours.</>
            )}
            {change && (
              <>
                {" "}
                <Strong>{change.by === 0 ? "No change" : `${change.by > 0 ? "Up" : "Down"} ${fmt(Math.abs(change.by))}`}</Strong> since {change.since}.
              </>
            )}
          </>
        )}
      </Headline>
      {!empty && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Stat label="You own" value={fmt(own)} />
            <Stat label="You owe" value={fmt(owe)} color={OWE} />
          </div>
          <div className="mt-4">
            <TowerAndHole
              totals={totals}
              paid={paid}
              towerLabel={`${paid > 0.98 ? "Yours" : "Own"} ${fmt(own - moved)}`}
              holeLabel={owe - moved > 0.5 ? `Owe ${fmt(owe - moved)}` : "All paid"}
              label={`What you own as a tower of ${fmt(own)}, next to a hole of ${fmt(owe)} for what you owe. Filling the hole leaves ${net < 0 ? `${fmt(-net)} still owed` : fmt(net)}.`}
            />
          </div>
          <ul className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12.5px] text-[#eef1ec]/75">
            {[["Cash within days", DAYS, days], ["Takes a while", WEEKS, weeks], ["Slow to sell", SLOW, slow]].filter(([, , v]) => v > 0).map(([name, color]) => (
              <li key={name} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: color }} /> {name}
              </li>
            ))}
          </ul>
          {owe > 0 && own > 0 && (
            <PlanPlayer months={STEPS} at={at} setAt={setAt} when={paid === 0 ? "Pay everything off" : paid === 1 ? "What's left is your net worth" : "Paying it off"} status={`${fmt(moved)} paid`} />
          )}
        </>
      )}
    </section>
  );
}
