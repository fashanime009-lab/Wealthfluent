import { goalName } from "@/services/tools/goalPlan";
import { addMonths, monthName } from "@/services/tools/months";
import { card, green, ink, muted } from "@/components/plan/styles";

const ORDERS = [
  { key: "ontime", title: "Most goals on time", about: "Meets every date it can. The rest come as soon as possible." },
  { key: "important", title: "Most important first", about: "Must-haves are filled before anything else." },
];

/** What gives way when the money can't do everything: both ways, as real results. */
export default function GoalOrder({ plan, goals, results, onChange }) {
  const top = [...goals].sort((a, b) => b.importance - a.importance || a.due - b.due)[0];
  const same = goals.every((g) => results.ontime.reached[g.id] === results.important.reached[g.id]);
  return (
    <fieldset className={`p-5 sm:p-6 ${card}`}>
      <legend className="sr-only">What comes first when the money can&apos;t cover everything</legend>
      <p className={`font-display text-[19px] font-bold tracking-[-0.01em] ${ink}`} aria-hidden="true">If it can&apos;t all fit</p>
      <div className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
        {ORDERS.map(({ key, title, about }) => {
          const r = results[key];
          const on = plan.order === key;
          const ready = r.reached[top.id];
          return (
            <label
              key={key}
              className={`cursor-pointer rounded-xl border-2 p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#34d399] ${
                on ? "border-[#047857] bg-[#047857]/[0.06] dark:border-[#34d399] dark:bg-[#34d399]/[0.07]" : "border-transparent bg-[#f6f7f3] hover:border-[#111814]/15 dark:bg-[#0b1210] dark:hover:border-[#eef1ec]/15"
              }`}
            >
              <input type="radio" name="goal-order" checked={on} onChange={() => onChange(key)} className="sr-only" />
              <span className={`block text-[14.5px] font-bold ${ink}`}>{title}</span>
              <span className={`block text-[12.5px] leading-5 ${muted}`}>{about}</span>
              <span className={`mt-2 block font-mono-tech text-[15px] font-semibold ${on ? green : ink}`}>
                {r.onTime.length} of {goals.length} on time
              </span>
              <span className={`mt-1 block text-[12.5px] leading-5 ${muted}`}>
                {goalName(top)} {ready === undefined ? "not reached" : ready === 0 ? "ready now" : `ready ${monthName(addMonths(plan.month, ready - 1), "short")}`}
              </span>
            </label>
          );
        })}
      </div>
      {same && <p className={`mt-3 text-[13px] leading-5 ${muted}`}>For this plan, both come out the same.</p>}
    </fieldset>
  );
}
