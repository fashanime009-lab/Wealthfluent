import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { card, green, ink, muted } from "@/components/plan/styles";
import { MOST_POPULAR_TOOLS } from "@/data/mostPopularTools";
import { matchTool } from "@/utils/toolFinder";
import { CATEGORY_COLORS } from "@/data/categoryColors";

// Verdicts sit outside the four calculator categories, but already own
// the deep-emerald "verdict room" everywhere else on this page — reusing
// that same color here keeps a verdict match visually legible as "this is
// a verdict, not a calculator" the instant the card appears.
const VERDICT_TONE = { name: "Verdict", bright: "#34d399", panel: "#052e22" };

function toneFor(category) {
  if (category === "verdict") return VERDICT_TONE;
  return CATEGORY_COLORS[category] ?? { ...VERDICT_TONE, name: category === "tax" ? "Tax & Salary" : "Planning tool" };
}

// The hero already answers "how rich are you compared to the world?", so that
// question is swapped for the next most useful one.
const QUESTIONS = MOST_POPULAR_TOOLS.map((tool) =>
  tool.route === "/net-worth-percentile"
    ? { question: "How much do I need to retire?", label: "Retirement Calculator", route: "/retirement-calculator" }
    : tool,
);

/** Type a question, or pick one of the most common ones. `state` goes with every link. */
export default function ToolFinder({ state }) {
  const [query, setQuery] = useState("");
  const match = useMemo(() => matchTool(query), [query]);
  const showFallback = query.trim().length >= 3 && !match;

  return (
    <section className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
      <div className={`p-5 sm:p-9 ${card}`}>
        <div>
          <h2 className={`font-display text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-[34px] ${ink}`}>Got a different question?</h2>
          <p className={`mt-2 max-w-[70ch] text-[14.5px] leading-7 ${muted}`}>
            Type it the way you&apos;d ask a friend. We match it to a tool in your browser, and nothing you type is stored or sent.
          </p>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Should I pay off my car loan or invest?"
            aria-label="What are you trying to figure out?"
            className="mt-5 h-14 w-full rounded-xl border border-[#111814]/15 bg-[#eef1ec]/60 px-4 text-[15px] text-[#111814] outline-none transition placeholder:text-[#111814]/55 focus:border-[#047857] dark:border-[#eef1ec]/15 dark:bg-[#0b1210] dark:text-[#eef1ec] dark:placeholder:text-[#eef1ec]/55 dark:focus:border-[#34d399]"
          />
          <div aria-live="polite">
            {match && <ResultCard match={match} state={state} />}
            {showFallback && (
              <p className={`mt-4 text-[14px] leading-6 ${muted}`}>
                Nothing matched that. Try other words, or see{" "}
                <Link to="/calculators" className={`font-semibold underline decoration-current/30 underline-offset-2 ${green}`}>
                  all calculators
                </Link>{" "}
                and{" "}
                <Link to="/verdict" className={`font-semibold underline decoration-current/30 underline-offset-2 ${green}`}>
                  all verdicts
                </Link>
                .
              </p>
            )}
          </div>
        </div>
        <div className="mt-7">
          <p className={`text-[13.5px] font-semibold ${muted}`}>Asked most often</p>
          <ul className="mt-2 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {QUESTIONS.map((q) => (
              <li key={q.route} className="border-t border-[#111814]/8 dark:border-[#eef1ec]/10">
                <Link to={q.route} state={state} className="group flex min-h-[56px] items-center justify-between gap-4 py-2.5">
                  <span>
                    <span className={`block text-[15.5px] font-semibold leading-snug ${ink}`}>{q.question}</span>
                    <span className={`text-[12.5px] ${muted}`}>{q.label}</span>
                  </span>
                  <ArrowRight size={17} aria-hidden="true" className={`flex-none transition-transform group-hover:translate-x-1 ${green}`} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function ResultCard({ match, state }) {
  const { tool, matchedTerms } = match;
  const tone = toneFor(tool.category);

  return (
    <div className="mt-4 flex flex-col gap-4 rounded-xl border-l-4 p-5 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: tone.bright, backgroundColor: tone.panel }}>
      <div className="min-w-0">
        <span className="text-[12px] font-semibold" style={{ color: tone.bright }}>
          {tone.name}
        </span>
        <h3 className="font-display mt-1 text-[16px] font-bold text-[#eef1ec]">{tool.title}</h3>
        <p className="mt-1 text-[13px] leading-5 text-[#eef1ec]/60">{tool.description}</p>
        {matchedTerms.length > 0 && (
          <p className="mt-2 text-[11.5px] text-[#eef1ec]/50">Matched: {matchedTerms.slice(0, 4).join(", ")}</p>
        )}
      </div>
      <Link
        to={tool.route}
        state={state}
        className="inline-flex h-10 flex-shrink-0 items-center rounded-lg px-5 text-[13px] font-semibold transition"
        style={{ backgroundColor: tone.bright, color: tone.panel }}
      >
        Open {tool.title}
      </Link>
    </div>
  );
}
