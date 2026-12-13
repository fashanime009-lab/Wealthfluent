import { Link } from "react-router-dom";
import { LESSONS } from "@/data/lessons";
import { lessonColor } from "@/data/lessonCategoryColors";
import Animated3D from "@/components/ui/Animated3D";
import SectionHead from "./SectionHead";

export default function LearningSection() {
  const featured = LESSONS.slice(0, 5);
  const categories = new Set(LESSONS.map((l) => l.category)).size;

  return (
    <section className="relative overflow-hidden py-12 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_420px_at_18%_40%,#f6ecd6_0%,transparent_100%)] dark:bg-[radial-gradient(700px_420px_at_18%_40%,#17241d_0%,transparent_100%)]"
      />
      <div className="relative mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12">
        <SectionHead
          eyebrow={`Learn · ${LESSONS.length} short lessons`}
          title="Learn the ideas behind the numbers."
          text={`${LESSONS.length} short lessons in ${categories} topics, each a few minutes long. One featured lesson a day, with a streak if you want one.`}
          link={{ to: "/learn", label: "All lessons" }}
        />

        <div className="mt-8 grid grid-cols-1 items-center gap-6 lg:grid-cols-[440px_1fr] lg:gap-10">
          {/* All 30 lessons as books, one colour per topic */}
          <Animated3D
            name="learn-bookshelf"
            label={`3D bookshelf of all ${LESSONS.length} lessons, one colour per topic.`}
            className="-my-6"
          />

          <div className="grid gap-3">
            {featured.map((lesson) => {
              const c = lessonColor(lesson.category);
              return (
                <Link
                  key={lesson.slug}
                  to={`/learn/${lesson.slug}`}
                  className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-[#111814]/10 bg-[#ffffff] py-4 pl-6 pr-4 transition hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-22px_rgba(10,60,40,0.45)] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]"
                >
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: c }} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[16px] font-bold text-[#111814] dark:text-[#eef1ec]">{lesson.title}</h3>
                    <p className="mt-0.5 truncate text-[13px] text-[#111814]/60 dark:text-[#eef1ec]/55">{lesson.summary}</p>
                  </div>
                  <span className="hidden flex-shrink-0 items-center gap-1.5 text-[12px] text-[#111814]/55 dark:text-[#eef1ec]/50 sm:flex">
                    <span className="h-2 w-2 rounded-full" style={{ background: c }} />
                    {lesson.category} · <span className="font-mono-tech tabular-nums">{lesson.readTime}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
