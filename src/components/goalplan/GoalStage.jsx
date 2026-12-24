import PlanPlayer from "@/components/plan/PlanPlayer";
import { planColor } from "@/components/plan/colors";
import { inYears } from "@/components/plan/time";
import { goalName } from "@/services/tools/goalPlan";
import { costAt } from "@/services/tools/goalPlanEngine";
import { addMonths, monthName } from "@/services/tools/months";
import GoalJars from "./GoalJars";

/** The answer, and the goals as jars that fill as the plan plays. */
export default function GoalStage({ plan, goals, result, needed, at, setAt, fmt, onUseNeeded }) {
  const months = result.months;
  const month = Math.round(at);
  const start = Object.fromEntries(goals.map((g) => [g.id, g.saved]));
  const balancesAt = (m) => (m === 0 ? start : result.schedule[Math.min(m, result.schedule.length) - 1].balances);
  const low = Math.floor(at);
  const between = (id) => balancesAt(low)[id] + (balancesAt(low + 1)[id] - balancesAt(low)[id]) * (at - low);
  const readyBy = (g, m) => result.reached[g.id] !== undefined && result.reached[g.id] <= m;
  const share = (g, balance) => Math.min(0.995, balance / costAt(g, Math.max(g.due, month)));

  const when = month === 0 ? "Today" : `After ${monthName(addMonths(plan.month, month - 1), "short")}`;
  const total = goals.reduce((sum, g) => sum + balancesAt(month)[g.id], 0);
  const late = goals.filter((g) => !result.onTime.includes(g.id));
  const lateBy = (g) => result.reached[g.id] - Math.max(0, g.due);
  const statusOf = (g) => {
    if (result.reached[g.id] === undefined) return { text: "Not reached", late: true };
    if (result.reached[g.id] === 0) return { text: "Ready now" };
    const name = monthName(addMonths(plan.month, result.reached[g.id] - 1), "short");
    return late.includes(g) ? { text: `${name}, ${inYears(lateBy(g))} late`, late: true } : { text: `${name}, on time` };
  };
  const last = goals.reduce((a, g) => ((result.reached[g.id] ?? Infinity) > (result.reached[a.id] ?? Infinity) ? g : a), goals[0]);
  const few = goals.length <= 3;
  const unset = plan.monthly <= 0 && plan.lump.amount <= 0;

  return (
    <section
      aria-label="Your goal plan"
      className="rounded-3xl bg-[radial-gradient(560px_320px_at_88%_6%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-6 shadow-[0_30px_50px_-28px_rgba(0,0,0,0.55)] sm:p-7"
    >
      <div aria-live="polite">
        <p className="font-display text-[17px] font-bold text-[#eef1ec]">{unset ? "One more number" : "Ready by the date you want"}</p>
        <p className={`font-display mt-1 text-[40px] font-extrabold leading-none tracking-[-0.03em] sm:text-[52px] ${result.allOnTime ? "text-[#34d399]" : "text-[#f2c14e]"}`}>
          {unset ? "Your monthly amount" : result.allOnTime ? (goals.length === 1 ? "On time" : goals.length === 2 ? "Both goals" : `All ${goals.length} goals`) : `${result.onTime.length} of ${goals.length} ${goals.length === 1 ? "goal" : "goals"}`}
        </p>
        <p className="mt-3 text-[14.5px] leading-6 text-[#eef1ec]/75">
          {unset
            ? "Set what you can save each month to see your plan."
            : result.allOnTime
            ? `${goalName(last)} is the last, in ${monthName(addMonths(plan.month, Math.max(0, months - 1)))}. You put in ${fmt(result.paidIn)}${result.grown >= 1 ? ` and growth adds about ${fmt(result.grown)}` : ""}.`
            : months
              ? `${late.map((g) => `${goalName(g)} is ready in ${monthName(addMonths(plan.month, result.reached[g.id] - 1))}`).slice(0, 2).join(", and ")}${late.length > 2 ? `, and ${late.length - 2} more ${late.length === 3 ? "is" : "are"} late` : ""}.`
              : "At this amount, some goals wouldn't be reached within 50 years."}
          {!result.allOnTime && needed > 0 && ` Saving ${fmt(needed)} a month would get everything there on time.`}
        </p>
        {!result.allOnTime && needed > 0 && (
          <button type="button" onClick={onUseNeeded} className="mt-3 rounded-full bg-[#34d399] px-5 py-2.5 text-[14px] font-bold text-[#0b1210] transition hover:bg-[#5be0b0]">
            Try {fmt(needed)} a month
          </button>
        )}
      </div>

      <div className="mt-6">
        <GoalJars
          goals={goals.map((g) => ({ id: g.id, color: g.color, ready: readyBy(g, month), filled: readyBy(g, month) ? 1 : share(g, between(g.id)) }))}
          label={`Jars filling for each goal. ${when}: ${goals.map((g) => `${goalName(g)} ${readyBy(g, month) ? "ready" : `${Math.round(share(g, balancesAt(month)[g.id]) * 100)}% saved`}`).join(", ")}.`}
        />
        <p className="text-center text-[12px] leading-5 text-[#eef1ec]/55">Each coin is a tenth of that goal. A lid means it&apos;s ready.</p>
      </div>

      <ul
        className={`mt-4 grid gap-y-4 ${few ? "" : goals.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 gap-x-3 sm:grid-cols-3"}`}
        style={few ? { gridTemplateColumns: `repeat(${goals.length}, minmax(0, 1fr))` } : undefined}
      >
        {goals.map((g) => {
          const status = statusOf(g);
          return (
            <li key={g.id} className={`min-w-0 px-0.5 ${goals.length <= 4 ? "text-center" : ""}`}>
              <p className="truncate text-[13px] font-semibold text-[#eef1ec]/85">
                <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: planColor(g) }} />
                {goalName(g)}
              </p>
              <p className="font-mono-tech text-[15px] font-semibold tabular-nums text-[#eef1ec]">{readyBy(g, month) ? "Ready" : fmt(balancesAt(month)[g.id])}</p>
              {!unset && <p className={`text-[12px] leading-4 ${status.late ? "text-[#f2c14e]" : "text-[#34d399]"}`}>{status.text}</p>}
            </li>
          );
        })}
      </ul>

      {months > 0 && !unset && <PlanPlayer months={months} at={at} setAt={setAt} when={when} status={`${fmt(total)} saved`} />}
    </section>
  );
}
