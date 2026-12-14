import SectionHead from "./SectionHead";

const STEPS = [
  {
    icon: "compass",
    title: "Pick a calculator or a decision",
    text: "Calculators for loans, investments, retirement and wealth — or a verdict tool if you're actually stuck between two options.",
  },
  {
    icon: "calculator",
    title: "Enter your real numbers",
    text: "Your loan amount, income, or expenses — not a demo. Every field has a sensible starting value, but the answer is only useful once it's yours.",
  },
  {
    icon: "chart",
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
            className="group relative rounded-3xl bg-[#ffffff] p-6 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 transition duration-300 hover:-translate-y-1 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10 sm:p-7"
          >
            {/* the arrow to the next step */}
            {i < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute -right-[22px] top-1/2 z-[1] hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-[#eef1ec] text-[#047857] ring-4 ring-[#eef1ec] dark:bg-[#0b1210] dark:text-[#34d399] dark:ring-[#0b1210] sm:grid"
              >
                →
              </span>
            )}
            <div className="flex items-start justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#047857] font-mono-tech text-[14px] font-semibold text-white shadow-[0_8px_16px_-8px_rgba(4,120,87,0.9)] dark:bg-[#34d399] dark:text-[#0b1210]">
                {i + 1}
              </span>
              <img
                src={`/3d/nav-icon-${step.icon}.webp`}
                alt=""
                aria-hidden="true"
                width="80"
                height="80"
                loading="lazy"
                className="-mr-2 -mt-2 h-[72px] w-[72px] drop-shadow-[0_10px_10px_rgba(10,40,30,0.22)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-[8deg] group-hover:scale-110"
              />
            </div>
            <h3 className="font-display mt-3 text-[18px] font-bold text-[#111814] dark:text-[#eef1ec]">{step.title}</h3>
            <p className="mt-2 text-[13.5px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/60">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
