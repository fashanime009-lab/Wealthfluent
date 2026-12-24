import PlanPlayer from "@/components/plan/PlanPlayer";
import { computeFinancialHealth, healthLevel } from "@/engine/financialProfile";
import { fundLasts, nextLevel } from "@/services/tools/healthPlan";
import { addMonths, monthName } from "@/services/tools/months";
import HealthPillars from "./HealthPillars";
import { PARTS, partColor } from "./parts";

/**
 * The score as a building, and where it's heading.
 *
 * months  forecast from today, [0] being now
 * last    the checkup before this one, or null
 * trying  the change being tried on, { label, clear }, or null
 */
export default function HealthStage({ months, month, last, trying, real, at, setAt, fmt }) {
  const today = computeFinancialHealth(months[0]);
  const horizon = months.length - 1;
  const low = Math.min(horizon, Math.floor(at));
  const a = computeFinancialHealth(months[low]);
  const b = computeFinancialHealth(months[Math.min(horizon, low + 1)]);
  const shown = computeFinancialHealth(months[Math.min(horizon, Math.round(at))]);
  const level = healthLevel(today.score);
  const next = nextLevel(months);
  const lasts = fundLasts(months[0]);
  const lastHealth = last && computeFinancialHealth(last);
  const change = lastHealth && today.score - lastHealth.score;
  const when = Math.round(at) === 0 ? "Today" : `In ${monthName(addMonths(month, Math.round(at)), "short")}`;

  let heading;
  if (lasts !== null) {
    heading =
      lasts > 0
        ? `You spend ${fmt(-today.monthlySavings)} a month more than you earn. Your emergency fund would cover that for ${lasts} ${lasts === 1 ? "month" : "months"}.`
        : `You spend ${fmt(-today.monthlySavings)} a month more than you earn, with no emergency fund to cover it.`;
  } else if (next) {
    heading = `Keep putting away ${fmt(today.monthlySavings)} a month and you reach “${next.level.label}” in ${monthName(addMonths(month, next.at))}.`;
  } else if (level.threshold === 80) {
    heading = "This is a strong base. The job now is to keep it there.";
  } else {
    heading = `At this pace the score is ${computeFinancialHealth(months[horizon]).score} in ${horizon ? monthName(addMonths(month, horizon)) : "five years"}. The steps below would move it faster.`;
  }

  return (
    <section
      aria-label="Your health score"
      className="rounded-3xl bg-[radial-gradient(560px_320px_at_88%_6%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-6 shadow-[0_30px_50px_-28px_rgba(0,0,0,0.55)] sm:p-7"
    >
      <div aria-live="polite">
        <p className="font-display text-[17px] font-bold text-[#eef1ec]">{trying ? "Your score would be" : "Your score"}</p>
        <p className={`font-display mt-1 text-[40px] font-extrabold leading-none tracking-[-0.03em] sm:text-[52px] ${today.score >= 60 ? "text-[#34d399]" : "text-[#f2c14e]"}`}>
          {today.score}
          <span className="text-[22px] tracking-normal text-[#eef1ec]/55"> / 100</span>
        </p>
        <p className="mt-2 text-[15px] font-semibold text-[#eef1ec]">
          {level.label}
          {trying && real !== today.score && <span className="font-normal text-[#eef1ec]/70"> · {today.score > real ? "up" : "down"} from {real}</span>}
          {!trying && change !== null && (
            <span className="font-normal text-[#eef1ec]/70">
              {" "}
              · {change === 0 ? "the same as" : `${change > 0 ? "up" : "down"} ${Math.abs(change)} since`} {monthName(last.month)}
            </span>
          )}
        </p>
        <p className="mt-2 text-[14.5px] leading-6 text-[#eef1ec]/75">{heading}</p>
        {trying && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" onClick={trying.clear} className="rounded-full bg-[#34d399] px-5 py-2.5 text-[14px] font-bold text-[#0b1210] transition hover:bg-[#5be0b0]">
              Back to my numbers
            </button>
            <span className="text-[13px] text-[#eef1ec]/70">Trying: {trying.label}</span>
          </div>
        )}
      </div>

      <div className="mt-5">
        <HealthPillars
          score={shown.score}
          parts={a.breakdown.map((p, i) => ({
            key: p.key,
            points: p.exact + (b.breakdown[i].exact - p.exact) * (at - low),
            before: trying || !lastHealth ? null : lastHealth.breakdown[i].exact,
          }))}
          label={`Four columns holding up a roof. ${when}: ${shown.breakdown.map((p) => `${PARTS[p.key].name} ${p.score} of 25`).join(", ")}. Total ${shown.score} of 100.`}
        />
      </div>
      {/* Lined up under the columns */}
      <ul className="mx-[8.75%] grid grid-cols-4">
        {shown.breakdown.map((p) => (
          <li key={p.key} className="min-w-0 text-center">
            <p className="text-[11.5px] font-semibold leading-4 text-[#eef1ec]/85 sm:text-[13px]">{PARTS[p.key].name}</p>
            <p className="font-mono-tech text-[14px] font-semibold tabular-nums sm:text-[15px]" style={{ color: partColor(p.exact) }}>
              {p.score}/25
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-center text-[12px] leading-5 text-[#eef1ec]/55">
        A full column is 25 points and reaches the roof.{!trying && lastHealth ? " A white ring is where it stood last time." : ""}
      </p>

      {horizon > 0 && <PlanPlayer months={horizon} at={at} setAt={setAt} when={when} status={`Score ${shown.score}`} />}
    </section>
  );
}
