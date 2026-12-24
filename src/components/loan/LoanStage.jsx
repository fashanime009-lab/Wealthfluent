import PlanPlayer from "@/components/plan/PlanPlayer";
import { inYears } from "@/components/plan/time";
import LoanBlocks from "./LoanBlocks";
import { GOLD, GREEN } from "./colors";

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

/** The payment, what it adds up to, and the loan year by year in 3D. */
export default function LoanStage({ loan, years, plan, plain, perYear, at, setAt, fmt }) {
  const last = perYear.length;
  const shown = Math.min(last, at ?? last);
  const now = perYear[Math.max(0, Math.ceil(shown) - 1)];
  const saved = plain.interest - plan.interest;
  const early = plain.months - plan.months;
  const share = plan.total > 0 ? Math.round((plan.interest / plan.total) * 100) : 0;
  const ahead = saved >= 1;

  return (
    <section
      aria-label="Your loan"
      className="rounded-3xl bg-[radial-gradient(560px_320px_at_88%_6%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-6 shadow-[0_30px_50px_-28px_rgba(0,0,0,0.55)] sm:p-7"
    >
      <div aria-live="polite">
        <p className="font-display text-[17px] font-bold text-[#eef1ec]">Your monthly EMI</p>
        <p className="font-display mt-1 break-words text-[40px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-[#34d399] sm:text-[52px]">{fmt(plan.emi)}</p>
        <p className="mt-3 text-[14.5px] leading-6 text-[#eef1ec]/80">
          {ahead ? (
            <>
              With the extra, you save <strong className="font-semibold text-[#f2c14e]">{fmt(saved)}</strong> in interest
              {early > 0 ? ` and finish ${inYears(early)} early.` : "."}
            </>
          ) : (
            loan > 0 ? `${share < 1 && plan.interest > 0 ? "Less than 1" : share}% of everything you pay back is interest.` : "Enter a loan amount to start."
          )}
        </p>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
        <Stat label="You borrow" value={fmt(loan)} color={GREEN} />
        <Stat label="Interest" value={fmt(plan.interest)} color={GOLD} />
        <Stat label="You pay back" value={fmt(plan.total)} />
      </div>

      {last > 0 && (
        <>
          <div className="mt-6">
            <LoanBlocks
              years={perYear}
              term={years}
              at={shown}
              label={`What you pay each year. Year 1: ${fmt(perYear[0].principal)} off the loan and ${fmt(perYear[0].interest)} of interest. Year ${last}: ${fmt(perYear[last - 1].principal)} off the loan and ${fmt(perYear[last - 1].interest)} of interest.`}
            />
          </div>
          <p className="mt-1 text-center text-[12.5px] leading-5 text-[#eef1ec]/65">
            Each column is a year of payments: green comes off the loan, gold is interest.
            {last < years && ` ${years - last === 1 ? "The empty one is a year" : `The ${years - last} empty ones are years`} you no longer pay.`}
          </p>
          <PlanPlayer months={last} at={shown} setAt={setAt} when={shown === 0 ? "Today" : `Year ${now.year}`} status={`${fmt(shown === 0 ? loan : now.balance)} still owed`} />
        </>
      )}
    </section>
  );
}
