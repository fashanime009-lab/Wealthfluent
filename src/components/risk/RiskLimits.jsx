import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { LEVELS, LOSSES, QUESTIONS, choicesText } from "@/services/tools/riskPlan";
import { LIMITS } from "./stage";

const option = (answers, key) => QUESTIONS.find((q) => q.key === key).options[answers[key]].toLowerCase();

/** Why the answer is what it is: the three limits side by side. */
export default function RiskLimits({ answers, result }) {
  const why = {
    time: `You need the money in ${option(answers, "horizon")}. The sooner that is, the less time there is to recover from a fall.`,
    money: [
      `You could live on cash for ${option(answers, "cushion")}.`,
      answers.income === 0 && "Your income goes up and down.",
      answers.people === 0 && "Others depend on what you earn.",
      result.health !== null && `Your health checkup scored ${result.health} of 100.`,
      "This is what stops a crash from forcing you to sell.",
    ]
      .filter(Boolean)
      .join(" "),
    nerve: `In the crash test you chose to ${choicesText(answers.choices)}, and you could accept losing ${
      answers.loss === 0 ? "almost nothing" : `${LOSSES[answers.loss]}%${answers.loss === LOSSES.length - 1 ? " or more" : ""}`
    } in a year. The lower of the two counts.`,
  };
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Your three limits</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>The lowest decides. A high one can&apos;t make up for a low one.</p>
      <ul className="mt-4 space-y-2.5">
        {Object.entries(LIMITS).map(([key, { name }]) => {
          const shares = LEVELS[result[key]].mix.shares;
          const lowest = result.decides.includes(key);
          return (
            <li key={key} className={`px-4 py-3.5 ${panel}`}>
              <p className="flex items-baseline justify-between gap-3">
                <span className={`text-[14.5px] font-bold ${ink}`}>
                  {name}
                  {lowest && <span className={`ml-2 text-[12.5px] font-semibold ${green}`}>decides</span>}
                </span>
                <span className={`font-mono-tech text-[15px] font-semibold ${ink}`}>up to {shares}%</span>
              </p>
              <div className="mt-2 h-2.5 rounded-full bg-[#111814]/[0.08] dark:bg-[#eef1ec]/10">
                <div className={`h-full rounded-full transition-[width] duration-500 ${lowest ? "bg-[#d79a1c] dark:bg-[#f2c14e]" : "bg-[#047857] dark:bg-[#34d399]"}`} style={{ width: `${shares}%` }} />
              </div>
              <p className={`mt-2 text-[13px] leading-5 ${muted}`}>{why[key]}</p>
            </li>
          );
        })}
      </ul>
      {answers.loss === 0 && (
        <p className="mt-3 text-[13px] leading-5 text-[#92580a] dark:text-[#f2c14e]">
          Even the most careful mix here fell 14% in 2022. If you can&apos;t accept any fall, a savings account or deposit fits better than investing.
        </p>
      )}
      {answers.loss !== 0 && answers.horizon === 0 && (
        <p className="mt-3 text-[13px] leading-5 text-[#92580a] dark:text-[#f2c14e]">
          For money you need within 3 years, a savings account or deposit is often the better home. Even this careful mix can fall.
        </p>
      )}
    </div>
  );
}
