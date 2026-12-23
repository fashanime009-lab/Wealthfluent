import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema } from "@/components/seo/schema";
import { green, ink, muted } from "@/components/learn/CourseLesson";
import { getCompletedSlugs, markLessonComplete } from "@/services/learningEngine";

const COUNT_WORDS = { 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six" };

/**
 * The page around a short course: heading, progress, the lessons and the
 * ending. `slugs` are the existing lessons' own, so progress made here and
 * on the separate lesson pages is the same progress; an entry can be a list
 * of slugs when one lesson here covers several there. `scope` is an optional
 * line under the heading saying who the course is for. `children` gets a
 * function returning the props every CourseLesson needs, by position.
 */
export default function CourseShell({ title, seoTitle, description, path, icon, slugs, scope, recap, next, note, children }) {
  const [completed, setCompleted] = useState([]);
  useEffect(() => {
    const refresh = () => setCompleted(getCompletedSlugs());
    refresh();
    window.addEventListener("finaiw:learning-updated", refresh);
    return () => window.removeEventListener("finaiw:learning-updated", refresh);
  }, []);

  const lessons = slugs.map((entry) => [entry].flat());
  const isDone = (lesson) => lesson.every((slug) => completed.includes(slug));
  const total = lessons.length;
  const doneCount = lessons.filter(isDone).length;

  const finish = (i) => () => {
    lessons[i].forEach(markLessonComplete);
    const target = document.getElementById(lessons[i + 1]?.[0] ?? "course-end");
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  };
  const shared = (i) => ({
    n: i + 1,
    id: lessons[i][0],
    done: isDone(lessons[i]),
    onDone: finish(i),
    nextLabel: i < total - 1 ? "Got it, next" : "Finish",
  });

  return (
    <div className="bg-[#eef1ec] bg-[radial-gradient(760px_460px_at_80%_0%,#dfeee4_0%,transparent_100%)] dark:bg-[#0b1210] dark:bg-[radial-gradient(760px_460px_at_80%_0%,#13241d_0%,transparent_100%)]">
      {/* noindex while the separate lesson pages still exist and cover the
          same topics. Remove it, and move the route from prerender.mjs's
          extras into routes.mjs, when those redirect here. */}
      <Seo
        title={seoTitle}
        description={description}
        path={path}
        noindex
        jsonLd={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Learn", path: "/learn" },
          { name: title, path },
        ])}
      />

      <div className="mx-auto max-w-[720px] px-5 py-10 sm:px-8 sm:py-14">
        <Link to="/learn" className={`text-[13px] font-semibold underline decoration-current/30 underline-offset-4 ${muted}`}>
          All lessons
        </Link>

        <div className="mt-6 flex items-start justify-between gap-5">
          <div>
            <h1 className={`font-display text-[38px] font-extrabold leading-[1.04] tracking-[-0.03em] sm:text-[50px] ${ink}`}>{title}</h1>
            <p className={`mt-4 max-w-[46ch] text-[16px] leading-7 ${muted}`}>
              {COUNT_WORDS[total] ?? total} questions, about two minutes each. Take a guess, then move the numbers and see why.
            </p>
            {scope && <p className={`mt-2 max-w-[46ch] text-[14.5px] leading-6 ${ink}`}>{scope}</p>}
          </div>
          <img src={icon} alt="" width="96" height="96" className="hidden h-24 w-24 shrink-0 sm:block" />
        </div>

        <div className="mt-6 flex items-center gap-3">
          <div className="grid flex-1 auto-cols-fr grid-flow-col gap-1.5" aria-hidden="true">
            {lessons.map(([slug], i) => (
              <span key={slug} className={`h-1.5 rounded-full transition-colors ${i < doneCount ? "bg-[#047857] dark:bg-[#34d399]" : "bg-[#111814]/10 dark:bg-[#eef1ec]/12"}`} />
            ))}
          </div>
          <p className={`font-mono-tech text-[12px] tabular-nums ${muted}`}>
            {doneCount} of {total} done
          </p>
        </div>

        <div className="mt-8 space-y-6">{children(shared)}</div>

        <section id="course-end" className="mt-10 scroll-mt-24">
          <h2 className={`font-display text-[26px] font-extrabold tracking-[-0.02em] ${ink}`}>
            {doneCount === total ? "That's the whole course." : "When you've done them all"}
          </h2>
          <p className={`mt-2 text-[15.5px] leading-7 ${ink}`}>{recap}</p>
          <Link to={next.to} className={`mt-3 inline-block text-[15.5px] font-semibold underline decoration-current/30 underline-offset-4 ${green}`}>
            {next.label}
          </Link>
          <p className={`mt-8 text-[13px] leading-5 ${muted}`}>By FINAIW Team. {note} This is education, not personal financial advice.</p>
        </section>
      </div>
    </div>
  );
}
