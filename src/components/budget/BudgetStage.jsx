import { useState } from "react";
import { Headline, Pills, Strong } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import { KINDS, RULES, monthly, percent, ruleOf, ruleThatFits } from "@/services/tools/budgetPlan";
import BudgetTowers from "./BudgetTowers";
import { KIND, UNUSED } from "./kinds";

// Red for money over plan, green for room left or savings beyond the target.
function tone(kind, gap) {
  if (Math.abs(gap) < 1) return "#eef1ec";
  return (kind === "save" ? gap > 0 : gap < 0) ? "#34d399" : "#ff8a73";
}

function status(kind, gap, fmt) {
  if (Math.abs(gap) < 1) return "On target";
  if (kind === "save") return gap > 0 ? `${fmt(gap)} above target` : `${fmt(-gap)} short`;
  return gap > 0 ? `${fmt(gap)} over` : `${fmt(-gap)} to spare`;
}

export default function BudgetStage({ plan, sums, onRule, onSaveLeft, fmt }) {
  const [picked, setPicked] = useState(null);
  const rule = ruleOf(plan);

  if (!plan.pay) {
    return (
      <section aria-label="Your month" className={stage}>
        <Headline title="Your budget starts with" value="your pay">
          Enter what reaches your bank each month. Then add what goes out, and your month appears here as towers.
        </Headline>
      </section>
    );
  }

  const { left, shares, totals, targets } = sums;
  const over = left <= -1;
  const spare = left >= 1;
  const short = targets.save - totals.save;
  const fits = ruleThatFits(plan);
  const suggested = fits && fits.id !== rule.id && shares.need > rule.need + 0.5 ? fits : null;
  const item = plan.items.find((i) => i.id === picked && i.amount > 0);
  const columns = left > plan.pay * 0.002 ? [...KINDS, "left"] : KINDS;

  return (
    <section aria-label="Your month" className={stage}>
      {sums.used === 0 ? (
        <Headline title="You have to plan" value={fmt(plan.pay)}>
          The rings show where {rule.label} would put it. Add what you spend and save, and the towers fill up.
        </Headline>
      ) : over ? (
        <Headline title="Each month, this plan overspends by" value={fmt(-left)} tone="#ff8a73">
          You bring home <Strong>{fmt(plan.pay)}</Strong> and the plan uses <Strong>{fmt(sums.used)}</Strong>. That gap usually ends up on a card. Close it before anything else.
        </Headline>
      ) : (
        <Headline title="You save" value={`${percent(shares.save)} of your pay`} tone={short >= 1 ? "#f2c14e" : "#34d399"}>
          {short >= 1 ? (
            <>
              That&apos;s <Strong>{fmt(totals.save)}</Strong> a month, <Strong>{fmt(short)}</Strong> short of the {rule.save}% target.
            </>
          ) : (
            <>
              That&apos;s <Strong>{fmt(totals.save)}</Strong> a month, which meets the {rule.save}% target.
            </>
          )}
          {spare && (
            <>
              {" "}
              Another <Strong>{fmt(left)}</Strong> has no job yet.
            </>
          )}
        </Headline>
      )}

      {spare && sums.used > 0 && (
        <button type="button" onClick={() => onSaveLeft(left)} className="mt-4 h-10 rounded-full bg-[#34d399] px-5 text-[13.5px] font-bold text-[#052e22] transition hover:bg-[#6ee7b7]">
          Save that {fmt(left)} too
        </button>
      )}

      <div className="mt-5">
        <BudgetTowers plan={plan} sums={sums} rule={rule} picked={item || picked === "left" ? picked : null} onPick={setPicked} />
        <dl className="grid gap-x-2 text-center" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
          {columns.map((k) => (
            <div key={k} className="min-w-0">
              <dt className="flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-[#eef1ec]/85">
                <span className="h-2 w-2 flex-none rounded-[2px]" style={{ backgroundColor: KIND[k]?.color ?? UNUSED }} />
                {KIND[k]?.name ?? "Unused"}
              </dt>
              <dd className="font-mono-tech mt-0.5 text-[18px] font-semibold tabular-nums text-[#eef1ec] sm:text-[20px]">{percent(k === "left" ? (left / plan.pay) * 100 : shares[k])}</dd>
              <dd className="mt-0.5 text-[11.5px] font-semibold leading-4 sm:text-[12.5px]" style={{ color: k === "left" ? "#eef1ec" : tone(k, totals[k] - targets[k]) }}>{k === "left" ? fmt(left) : status(k, totals[k] - targets[k], fmt)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-center text-[12.5px] leading-5 text-[#eef1ec]/65" aria-live="polite">
          {item ? (
            <>
              <Strong>{item.name || "Unnamed"}</Strong>: {fmt(monthly(item))} a month, {percent((monthly(item) / plan.pay) * 100)} of your pay
            </>
          ) : (
            "Each slab is one item on your list, so tap one to see it. The ring is the target."
          )}
        </p>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="text-[13px] font-semibold text-[#eef1ec]/85">Needs / wants / savings</p>
        <Pills options={RULES} value={rule.id} onChange={onRule} label="Budget rule" className="mt-2.5" />
        {suggested && (
          <p className="mt-3 text-[13px] leading-5 text-[#eef1ec]/75">
            Your needs take {percent(shares.need)}, so {rule.label} is a stretch right now.{" "}
            <button type="button" onClick={() => onRule(suggested.id)} className="font-semibold text-[#34d399] underline underline-offset-4">
              Try {suggested.label}
            </button>
          </p>
        )}
        {!fits && (
          <p className="mt-3 text-[13px] leading-5 text-[#eef1ec]/75">
            Your needs take {percent(shares.need)} of your pay, more than any of these rules allow. Look at the biggest one first. Even a small amount saved is a start.
          </p>
        )}
      </div>
    </section>
  );
}
