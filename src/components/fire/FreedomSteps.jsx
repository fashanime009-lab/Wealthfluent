import { card, green, ink, muted, panel } from "@/components/plan/styles";

const NAMES = { 7: "A week of every month", 15: "Half of every month", 21: "Three weeks of every month", 30: "Every day: work is optional" };

/** The ages at which the money first pays for more of the month. */
export default function FreedomSteps({ steps, age, coastAge, target }) {
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Freedom comes in steps</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>You don&apos;t have to wait for the last one to work less.</p>
      <ol className="mt-4 space-y-2.5">
        {steps.map((s) => (
          <li key={s.days} className={`flex items-center justify-between gap-4 px-4 py-3.5 ${panel}`}>
            <span className={`text-[14px] font-semibold ${ink}`}>{NAMES[s.days]}</span>
            <span className={`flex-none font-mono-tech text-[14px] font-semibold tabular-nums ${s.age === null ? muted : green}`}>
              {s.age === null ? "Not yet" : s.age === age ? "Now" : `Age ${s.age}`}
            </span>
          </li>
        ))}
      </ol>
      <p className={`mt-4 text-[13.5px] leading-6 ${muted}`}>
        <strong className={`font-semibold ${ink}`}>Coast FIRE:</strong>{" "}
        {coastAge === null
          ? `this plan can't stop investing early and still be free at ${target}.`
          : coastAge === age
            ? `you could stop investing now and still be free at ${target}.`
            : `you could stop investing at ${coastAge} and still be free at ${target}.`}
      </p>
    </div>
  );
}
