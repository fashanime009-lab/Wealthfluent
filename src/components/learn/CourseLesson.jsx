import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, X } from "lucide-react";

export const green = "text-[#047857] dark:text-[#34d399]";
export const ink = "text-[#111814] dark:text-[#eef1ec]";
export const muted = "text-[#111814]/65 dark:text-[#eef1ec]/60";
const line = "border-[#111814]/10 dark:border-[#eef1ec]/10";
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] dark:focus-visible:outline-[#34d399]";

export function Slider({ label, value, onChange, min, max, step = 1, display }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className={`text-[13.5px] font-medium ${ink}`}>
          {label}
        </label>
        <span className={`font-mono-tech text-[16px] font-semibold tabular-nums ${green}`}>{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` }}
        className="pill-range mt-3 w-full"
      />
    </div>
  );
}

/** Labelled bars on one shared scale; `parts` stack inside a bar. */
export function Bars({ rows, max }) {
  return (
    <div className="space-y-3.5">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="flex items-baseline justify-between gap-4">
            <span className={`text-[13.5px] ${muted}`}>{row.label}</span>
            <span className={`font-mono-tech text-[16px] font-semibold tabular-nums ${row.strong ? green : ink}`}>{row.display}</span>
          </div>
          <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#111814]/[0.07] dark:bg-[#eef1ec]/10" aria-hidden="true">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${row.strong ? "bg-[#047857] dark:bg-[#34d399]" : "bg-[#f2c14e]"}`}
              style={{ width: `${Math.max(1.5, Math.min(100, (row.value / max) * 100))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * One two-minute lesson: guess, see the answer and play with it, one idea,
 * one thing to do, one source. The answer is always in the HTML (just
 * `hidden` until you guess) so it's there for search engines too.
 */
export default function CourseLesson({ n, id, title, question, options, answer, explain, children, idea, action, source, done, onDone, nextLabel }) {
  const [guess, setGuess] = useState(null);
  const [open, setOpen] = useState(false);
  const revealRef = useRef(null);
  const right = guess === answer;

  // Bring the answer into view if it opened below the fold.
  useEffect(() => {
    const el = revealRef.current;
    if (!open || !el) return;
    const top = el.getBoundingClientRect().top;
    if (top > window.innerHeight * 0.45) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + top - window.innerHeight * 0.3, behavior: smooth ? "smooth" : "auto" });
    }
  }, [open]);

  const pick = (key) => {
    setGuess(key);
    setOpen(true);
  };

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`scroll-mt-24 rounded-2xl border ${line} bg-[#ffffff] px-5 py-6 shadow-[0_24px_48px_-30px_rgba(20,40,30,0.35)] dark:bg-[#0f1714] sm:px-8 sm:py-8`}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-mono-tech text-[14px] font-semibold ${
            done ? "bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#052e22]" : `bg-[#047857]/10 dark:bg-[#34d399]/10 ${green}`
          }`}
        >
          {done ? <Check size={16} strokeWidth={3} /> : n}
        </span>
        <h2 id={`${id}-title`} className={`text-[14.5px] font-semibold ${muted}`}>
          {title}
          {done && <span className="sr-only"> (completed)</span>}
        </h2>
      </div>

      <p className={`font-display mt-4 text-[22px] font-extrabold leading-snug tracking-[-0.015em] sm:text-[25px] ${ink}`}>{question}</p>

      <div className="mt-5 grid gap-2 sm:grid-cols-2" role="group" aria-label="Your guess">
        {options.map((o) => {
          const isAnswer = open && o.key === answer;
          const isWrong = open && o.key === guess && !right;
          return (
            <button
              key={o.key}
              type="button"
              disabled={open}
              onClick={() => pick(o.key)}
              className={`flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[15px] transition ${focus} ${
                isAnswer
                  ? `border-[#047857] bg-[#047857]/[0.08] font-semibold dark:border-[#34d399] dark:bg-[#34d399]/10 ${ink}`
                  : open
                    ? `${line} bg-transparent ${muted}`
                    : `${line} bg-[#f6f7f3] ${ink} hover:-translate-y-px hover:border-[#047857]/40 dark:bg-[#0b1210] dark:hover:border-[#34d399]/40`
              }`}
            >
              {o.label}
              {isAnswer && <Check size={17} strokeWidth={3} className={green} aria-label="Correct answer" />}
              {isWrong && <X size={17} strokeWidth={3} aria-label="Your guess" />}
            </button>
          );
        })}
      </div>

      {!open && (
        <button type="button" onClick={() => setOpen(true)} className={`mt-3 min-h-11 text-[13.5px] underline decoration-current/30 underline-offset-4 ${muted} ${focus}`}>
          Skip the guess, show me
        </button>
      )}

      <div ref={revealRef} hidden={!open}>
        <p aria-live="polite" className={`mt-6 text-[16px] leading-7 ${ink}`}>
          {guess !== null && <strong className="font-semibold">{right ? "You got it. " : "Not quite. "}</strong>}
          {explain}
        </p>

        <div className="mt-5 space-y-6 rounded-2xl bg-[#f6f7f3] p-5 dark:bg-[#0b1210] sm:p-6">{children}</div>

        <h3 className={`font-display mt-7 text-[18px] font-extrabold ${ink}`}>Remember this</h3>
        <p className={`mt-1.5 text-[15.5px] leading-7 ${ink}`}>{idea}</p>

        <h3 className={`font-display mt-6 text-[18px] font-extrabold ${ink}`}>Do this today</h3>
        <p className={`mt-1.5 text-[15.5px] leading-7 ${ink}`}>
          {action.text}{" "}
          <Link to={action.to} className={`font-semibold underline decoration-current/30 underline-offset-4 ${green}`}>
            {action.label}
          </Link>
        </p>

        <p className={`mt-6 text-[13px] leading-5 ${muted}`}>
          Source:{" "}
          <a href={source.href} target="_blank" rel="noopener noreferrer" className="underline decoration-current/30 underline-offset-2">
            {source.label}
          </a>
        </p>

        <button
          type="button"
          onClick={onDone}
          className={`mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-[#047857] px-6 text-[15px] font-bold text-white shadow-[0_12px_24px_-12px_rgba(4,120,87,0.8)] transition hover:-translate-y-px hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#052e22] dark:hover:bg-[#6ee7b7] ${focus}`}
        >
          {nextLabel} <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}
