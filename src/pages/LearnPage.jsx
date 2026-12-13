import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import Animated3D from "@/components/ui/Animated3D";
import { lessonColor } from "@/data/lessonCategoryColors";
import { breadcrumbSchema } from "@/components/seo/schema";
import { LESSONS, getTodaysLesson } from "@/data/lessons";
import { getCompletedSlugs, getStreak, getLessonsCompletedCount } from "@/services/learningEngine";

const colorOf = lessonColor;

function LessonCard({ lesson, done }) {
  return (
    <Link
      to={`/learn/${lesson.slug}`}
      className="group flex gap-3 rounded-xl border border-[#111814]/10 bg-[#ffffff] p-4 transition hover:-translate-y-0.5 hover:border-[#111814]/25 hover:shadow-[0_14px_28px_-20px_rgba(10,60,40,0.45)] dark:border-[#eef1ec]/10 dark:bg-[#0f1714] dark:hover:border-[#eef1ec]/25"
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full border-2 text-[11px] font-extrabold text-white ${
          done ? "border-[#047857] bg-[#047857] dark:border-[#34d399] dark:bg-[#34d399] dark:text-[#0b1210]" : "border-[#111814]/20 dark:border-[#eef1ec]/25"
        }`}
      >
        {done ? "✓" : ""}
      </span>
      <div className="min-w-0">
        <h3 className="font-display text-[15px] font-bold leading-snug text-[#111814] dark:text-[#eef1ec]">
          {lesson.title}
          {done && <span className="sr-only"> (completed)</span>}
        </h3>
        <p className="mt-1 line-clamp-2 text-[12.5px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">{lesson.summary}</p>
        <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">
          <span className="h-[7px] w-[7px] rounded-full" style={{ background: colorOf(lesson.category) }} />
          {lesson.category} · <span className="font-mono-tech tabular-nums">{lesson.readTime}</span>
        </p>
      </div>
    </Link>
  );
}

export default function LearnPage() {
  const [completed, setCompleted] = useState([]);
  const [streak, setStreak] = useState(0);
  const [total, setTotal] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const todaysLesson = getTodaysLesson();
  const libraryRef = useRef(null);
  const previousCategory = useRef(activeCategory);

  useEffect(() => {
    const refresh = () => {
      setCompleted(getCompletedSlugs());
      setStreak(getStreak());
      setTotal(getLessonsCompletedCount());
    };
    refresh();
    window.addEventListener("finaiw:learning-updated", refresh);
    return () => window.removeEventListener("finaiw:learning-updated", refresh);
  }, []);

  const categories = [...new Set(LESSONS.map((l) => l.category))];

  const filteredLessons = useMemo(() => {
    if (activeCategory === "All") return LESSONS;
    return LESSONS.filter((l) => l.category === activeCategory);
  }, [activeCategory]);

  // Every lesson in the chosen category is rendered — no paging — so all 30
  // links are in the prerendered HTML for crawlers, not just the first page.
  useEffect(() => {
    // Only scroll when the user actually changes category, not on first
    // mount. Comparing against the previous value (rather than a
    // "first render" flag) also holds up under StrictMode's double effect run.
    if (previousCategory.current === activeCategory) return;
    previousCategory.current = activeCategory;
    libraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [activeCategory]);

  return (
    <div className="bg-[#eef1ec] bg-[radial-gradient(760px_460px_at_80%_8%,#dfeee4_0%,transparent_100%)] dark:bg-[#0b1210] dark:bg-[radial-gradient(760px_460px_at_80%_8%,#13241d_0%,transparent_100%)]">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:px-12 lg:py-14">
        <Seo
          title="Learn — One Real Financial Lesson a Day"
          description="One real financial lesson a day — foundational personal finance concepts explained clearly, with a genuine streak to track your progress."
          path="/learn"
          keywords="financial education, personal finance lessons, money basics, investing basics"
          jsonLd={breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Learn", path: "/learn" },
          ])}
        />

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_400px]">
          <div>
            <span className="rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]">
              Learn · {LESSONS.length} short lessons
            </span>
            <h1 className="font-display mt-4 text-[38px] font-extrabold leading-[1.04] tracking-[-0.03em] text-[#111814] dark:text-[#eef1ec] sm:text-[50px]">
              Learn something <span className="text-[#047857] dark:text-[#34d399]">new every day.</span>
            </h1>
            <p className="mt-4 max-w-[54ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
              Not another blog feed. Short, real lessons on the ideas that change money decisions: one featured
              lesson a day, and the full library whenever you want to go deeper.
            </p>

            {/* Real progress from this device, not decoration */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-[1.2fr_1.2fr_0.8fr]">
              <div className="rounded-2xl border border-[#111814]/10 bg-[#ffffff] px-4 py-3 dark:border-[#eef1ec]/10 dark:bg-[#0f1714]">
                <p className="text-[11.5px] font-medium text-[#111814]/60 dark:text-[#eef1ec]/55">Your streak</p>
                <p className="font-mono-tech mt-0.5 text-[24px] font-semibold tabular-nums text-[#047857] dark:text-[#34d399]">
                  {streak}
                  <span className="ml-1 font-sans text-[12px] font-medium text-[#111814]/55 dark:text-[#eef1ec]/50">
                    {streak === 1 ? "day" : "days"}
                  </span>
                </p>
                <div className="mt-1.5 flex gap-1" aria-hidden="true">
                  {Array.from({ length: 7 }, (_, i) => (
                    <span
                      key={i}
                      className={`h-2 flex-1 rounded ${i < Math.min(streak, 7) ? "bg-[#f2a93b]" : "bg-[#111814]/10 dark:bg-[#eef1ec]/12"}`}
                    />
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-[#111814]/10 bg-[#ffffff] px-4 py-3 dark:border-[#eef1ec]/10 dark:bg-[#0f1714]">
                <p className="text-[11.5px] font-medium text-[#111814]/60 dark:text-[#eef1ec]/55">Lessons completed</p>
                <p className="font-mono-tech mt-0.5 text-[24px] font-semibold tabular-nums text-[#047857] dark:text-[#34d399]">
                  {total}
                  <span className="ml-1 font-sans text-[12px] font-medium text-[#111814]/55 dark:text-[#eef1ec]/50">/ {LESSONS.length}</span>
                </p>
                <div className="mt-1.5 h-2 overflow-hidden rounded bg-[#111814]/10 dark:bg-[#eef1ec]/12">
                  <div
                    className="h-full bg-gradient-to-r from-[#34d399] to-[#047857]"
                    style={{ width: `${Math.min(100, (total / LESSONS.length) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="col-span-2 rounded-2xl border border-[#111814]/10 bg-[#ffffff] px-4 py-3 dark:border-[#eef1ec]/10 dark:bg-[#0f1714] sm:col-span-1">
                <p className="text-[11.5px] font-medium text-[#111814]/60 dark:text-[#eef1ec]/55">Categories</p>
                <p className="font-mono-tech mt-0.5 text-[24px] font-semibold tabular-nums text-[#047857] dark:text-[#34d399]">
                  {categories.length}
                </p>
              </div>
            </div>
          </div>

          {/* The library itself: all 30 lessons as books, one colour per
              category (the same colours as the chips and cards below). */}
          <Animated3D
            name="learn-bookshelf"
            label={`3D bookshelf of all ${LESSONS.length} lessons, one colour per category.`}
            className="-my-6"
          />
        </div>

        {/* Today's featured lesson */}
        <Link
          to={`/learn/${todaysLesson.slug}`}
          className="group relative mt-10 flex flex-col justify-between gap-5 overflow-hidden rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-6 pl-8 shadow-[0_18px_40px_-26px_rgba(10,60,40,0.35)] transition hover:border-[#34d399] dark:border-[#eef1ec]/10 dark:bg-[#0f1714] sm:flex-row sm:items-center sm:p-7 sm:pl-9"
        >
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: colorOf(todaysLesson.category) }} />
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.04em] text-[#047857] dark:text-[#34d399]">
              Today's lesson{" "}
              <span className="font-medium normal-case tracking-normal text-[#111814]/55 dark:text-[#eef1ec]/50">
                · {todaysLesson.category} · {todaysLesson.readTime}
              </span>
            </p>
            <h2 className="font-display mt-1.5 text-[24px] font-extrabold leading-snug tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">
              {todaysLesson.title}
            </h2>
            <p className="mt-1.5 max-w-xl text-[13.5px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/60">
              {todaysLesson.summary}
            </p>
          </div>
          <span className="inline-flex flex-shrink-0 items-center rounded-xl bg-[#047857] px-4 py-2.5 text-[13.5px] font-semibold text-white transition group-hover:bg-[#065f46]">
            {completed.includes(todaysLesson.slug) ? "Read again" : "Start today's lesson"} →
          </span>
        </Link>

        {/* Full library */}
        <div ref={libraryRef} className="mt-14 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-[24px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">
              All lessons
            </h2>
            <span className="font-mono-tech text-[12px] tabular-nums text-[#111814]/60 dark:text-[#eef1ec]/50">
              {filteredLessons.length} lesson{filteredLessons.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {["All", ...categories].map((category) => {
              const count = category === "All" ? LESSONS.length : LESSONS.filter((l) => l.category === category).length;
              const active = activeCategory === category;
              const color = category === "All" ? null : colorOf(category);
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveCategory(category)}
                  style={active && color ? { borderColor: color, boxShadow: `0 0 0 3px ${color}24` } : undefined}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition ${
                    active && !color
                      ? "border-[#111814] bg-[#111814] text-white dark:border-[#eef1ec] dark:bg-[#eef1ec] dark:text-[#0b1210]"
                      : active
                        ? "bg-[#ffffff] text-[#111814] dark:bg-[#0f1714] dark:text-[#eef1ec]"
                        : "border-[#111814]/12 bg-[#ffffff] text-[#111814]/70 hover:border-[#111814]/30 dark:border-[#eef1ec]/12 dark:bg-[#0f1714] dark:text-[#eef1ec]/70 dark:hover:border-[#eef1ec]/30"
                  }`}
                >
                  {color && <span className="h-[9px] w-[9px] rounded-full" style={{ background: color }} />}
                  {category}
                  <span className="font-mono-tech text-[12px] font-semibold tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>

          {filteredLessons.length === 0 ? (
            <p className="mt-8 rounded-xl border border-[#111814]/10 p-6 text-center text-[13px] font-medium text-[#111814]/60 dark:border-[#eef1ec]/10 dark:text-[#eef1ec]/50">
              No lessons in this category yet.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredLessons.map((lesson) => (
                <LessonCard key={lesson.slug} lesson={lesson} done={completed.includes(lesson.slug)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
