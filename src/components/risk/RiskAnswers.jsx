import { useId } from "react";
import SliderField from "@/components/calculators/SliderField";
import { card, green, ink, muted } from "@/components/plan/styles";
import { LOSSES, QUESTIONS, choicesText, rideDone } from "@/services/tools/riskPlan";

function Question({ q, value, onChange, note }) {
  const id = useId();
  return (
    <fieldset>
      <legend className={`text-[14px] font-semibold ${ink}`}>{q.ask}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {q.options.map((label, i) => {
          const on = value === i;
          return (
            <label
              key={label}
              className={`flex h-10 cursor-pointer items-center rounded-full px-4 text-[13.5px] font-semibold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#34d399] ${
                on ? "bg-[#047857] text-white" : `border border-[#111814]/15 hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`
              }`}
            >
              <input type="radio" name={id} checked={on} onChange={() => onChange(i)} className="sr-only" />
              {label}
            </label>
          );
        })}
      </div>
      {note && <p className={`mt-2 text-[12.5px] leading-5 ${muted}`}>{note}</p>}
    </fieldset>
  );
}

/** Five short questions and the crash test, all changeable at any time. */
export default function RiskAnswers({ test, max, step, fmt, onAmount, onAnswer, onRide, riding, fromCheckup }) {
  const { answers, amount } = test;
  const done = rideDone(answers.choices);
  const loss = LOSSES[answers.loss];
  const notes = {
    cushion: fromCheckup && "Filled in from your health checkup.",
    loss: Number.isInteger(answers.loss) && answers.loss > 0 && `That's ${fmt((amount * loss) / 100)} of ${fmt(amount)}.`,
  };
  return (
    <div className={`space-y-6 p-5 sm:p-6 ${card}`}>
      <SliderField label="Money you'd invest" value={amount} onChange={onAmount} min={step} max={max} step={step} format={fmt} />
      {QUESTIONS.map((q) => (
        <Question key={q.key} q={q} value={answers[q.key]} onChange={(v) => onAnswer(q.key, v)} note={notes[q.key]} />
      ))}
      <div className="border-t border-[#111814]/10 pt-5 dark:border-[#eef1ec]/10">
        <p className={`text-[14px] font-semibold ${ink}`}>What do you do when it falls?</p>
        <p className={`mt-1 text-[13px] leading-5 ${muted}`}>
          {done
            ? `In the crash test: ${choicesText(answers.choices)}.`
            : "Don't guess. Play through a real crash with your own amount. It takes under a minute."}
        </p>
        <button
          type="button"
          onClick={onRide}
          disabled={riding}
          className={`mt-3 h-11 rounded-full px-6 text-[14px] font-bold transition disabled:opacity-45 ${
            done ? `border border-[#111814]/15 dark:border-[#eef1ec]/15 ${green}` : "bg-[#047857] text-white hover:bg-[#065f46]"
          }`}
        >
          {done ? "Play it again" : "Start the crash test"}
        </button>
      </div>
    </div>
  );
}
