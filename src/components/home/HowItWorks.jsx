import SectionHead from "./SectionHead";

const STEPS = [
  {
    title: "Pick a calculator or a decision",
    text: "Calculators for loans, investments, retirement and wealth — or a verdict tool if you're actually stuck between two options.",
  },
  {
    title: "Enter your real numbers",
    text: "Your loan amount, income, or expenses — not a demo. Every field has a sensible starting value, but the answer is only useful once it's yours.",
  },
  {
    title: "Get the number, not a guess",
    text: "A computed result with the formula shown, or — for a verdict — a simulation of both paths and which one wins, month by month.",
  },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
      <SectionHead eyebrow="How it works" title="Three steps, real maths." />
      <ol className="mt-8 grid gap-4 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            className="relative rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-6 dark:border-[#eef1ec]/10 dark:bg-[#0f1714]"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#047857] font-mono-tech text-[14px] font-semibold text-white dark:bg-[#34d399] dark:text-[#0b1210]">
              {i + 1}
            </span>
            <h3 className="font-display mt-4 text-[17px] font-bold text-[#111814] dark:text-[#eef1ec]">{step.title}</h3>
            <p className="mt-2 text-[13.5px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/60">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
