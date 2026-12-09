import { Link } from "react-router-dom";
import { MOST_POPULAR_TOOLS } from "@/data/mostPopularTools";
import SectionHead from "./SectionHead";

// The hero above already answers "how rich are you compared to the world?",
// so on the home page that card is swapped for the next most useful
// question instead of repeating it.
const HOME_QUESTIONS = MOST_POPULAR_TOOLS.map((tool) =>
  tool.route === "/net-worth-percentile"
    ? { question: "How much do I need to retire?", label: "Retirement Calculator", route: "/retirement-calculator" }
    : tool,
);

// One accent per card so the grid isn't six identical boxes.
const ACCENTS = ["#047857", "#1d4ed8", "#b7892b", "#7c3aed", "#0f766e", "#d9573a"];

// Big, question-framed entry points right below the hero — GA4 showed
// visitors browsing the homepage and hub pages without opening a
// calculator, so this leads with the question a visitor actually has
// ("Should I rent or buy?"), not a tool name.
export default function QuestionCards() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
      <SectionHead eyebrow="Start with a question" title="What are you trying to figure out?" />
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {HOME_QUESTIONS.map((tool, i) => {
          const c = ACCENTS[i % ACCENTS.length];
          return (
            <Link
              key={tool.route}
              to={tool.route}
              className="group relative flex min-h-[168px] flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-6 transition hover:-translate-y-1 hover:shadow-[0_22px_40px_-26px_rgba(10,60,40,0.45)] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-[0.12] transition group-hover:opacity-[0.2]"
                style={{ background: c }}
              />
              <div className="relative">
                <span className="font-mono-tech text-[12px] font-semibold tabular-nums" style={{ color: c }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="font-display mt-2 text-[20px] font-bold leading-snug tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">
                  {tool.question}
                </p>
              </div>
              <span className="relative flex items-center justify-between text-[13.5px] font-semibold text-[#111814]/75 dark:text-[#eef1ec]/75">
                {tool.label}
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 place-items-center rounded-full text-white transition group-hover:translate-x-0.5"
                  style={{ background: c }}
                >
                  →
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
