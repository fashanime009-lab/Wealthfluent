import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema } from "@/components/seo/schema";
import Animated3D from "@/components/ui/Animated3D";
import { BLOG_POSTS } from "@/blog/posts";
import { formatPostDate } from "@/blog/formatDate";

// One colour per blog category, for the chips, pills and card edges.
// A category not listed here (a new one) falls back to the brand green.
const CATEGORY_COLORS = {
  Investing: "#047857",
  "Wealth Building": "#7c3aed",
  "Loans & Interest": "#1d4ed8",
  Retirement: "#b7892b",
  Insurance: "#0f766e",
  Compliance: "#d9573a",
  "Money & People": "#be185d",
};
const colorOf = (category) => CATEGORY_COLORS[category] ?? "#047857";

// The 3D on this page plays the table from this article (1 million at 8%:
// what you put in vs growth, for 10 to 40 years), so the chip next to it
// links there.
const POPUP_SOURCE = "how-much-to-invest-to-become-a-millionaire";

function CategoryPill({ category }) {
  const c = colorOf(category);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold"
      style={{ color: c, background: `${c}14` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
      <span className="dark:brightness-150">{category}</span>
    </span>
  );
}

function Meta({ fm }) {
  return (
    <p className="flex items-center gap-2 text-[12.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">
      <span>{formatPostDate(fm.datePublished)}</span>
      <span aria-hidden="true">·</span>
      <span>{fm.readTime}</span>
    </p>
  );
}

function FeaturedPost({ post }) {
  const fm = post.frontmatter;
  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group grid overflow-hidden rounded-3xl border border-[#111814]/10 bg-[#ffffff] shadow-[0_26px_50px_-34px_rgba(10,60,40,0.5)] transition hover:-translate-y-1 dark:border-[#eef1ec]/10 dark:bg-[#0f1714] lg:grid-cols-[1.15fr_1fr]"
    >
      {/* The hero images have their own headline text in them, so they're
          shown whole (never cropped), centred on a dark backing. */}
      <div className="relative flex items-center overflow-hidden">
        <img
          src={fm.heroImage}
          alt=""
          aria-hidden="true"
          width="1200"
          height="630"
          className="absolute inset-0 h-full w-full scale-125 object-cover opacity-90 blur-2xl"
        />
        <img
          src={fm.heroImage}
          alt={fm.heroAlt || fm.h1}
          width={1200}
          height={630}
          className="relative aspect-[1200/630] w-full object-contain transition duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col justify-center p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#111814] px-2.5 py-1 text-[11.5px] font-bold uppercase tracking-[0.06em] text-white dark:bg-[#eef1ec] dark:text-[#0b1210]">
            Latest
          </span>
          <CategoryPill category={fm.category} />
        </div>
        <h2 className="font-display mt-4 text-[26px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#111814] dark:text-[#eef1ec] sm:text-[32px]">
          {fm.h1}
        </h2>
        <p className="mt-3 text-[14.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">{fm.metaDescription}</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <Meta fm={fm} />
          <span className="inline-flex h-11 items-center rounded-xl bg-[#047857] px-5 text-[13.5px] font-semibold text-white transition group-hover:bg-[#065f46]">
            Read article →
          </span>
        </div>
      </div>
    </Link>
  );
}

function PostCard({ post }) {
  const fm = post.frontmatter;
  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#111814]/10 bg-[#ffffff] transition hover:-translate-y-1 hover:shadow-[0_22px_40px_-26px_rgba(10,60,40,0.5)] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]"
    >
      <div className="relative overflow-hidden">
        <img
          src={fm.heroImage}
          alt={fm.heroAlt || fm.h1}
          width={1200}
          height={630}
          loading="lazy"
          className="aspect-[1200/630] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1" style={{ background: colorOf(fm.category) }} />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <CategoryPill category={fm.category} />
        <h3 className="font-display mt-3 text-[18px] font-bold leading-snug text-[#111814] dark:text-[#eef1ec]">{fm.h1}</h3>
        <p className="mt-2 line-clamp-2 text-[13.5px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/55">{fm.metaDescription}</p>
        <div className="mt-auto flex items-center justify-between pt-5">
          <Meta fm={fm} />
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-full text-white transition group-hover:translate-x-0.5"
            style={{ background: colorOf(fm.category) }}
          >
            →
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function BlogIndexPage() {
  const [active, setActive] = useState("All");
  const listRef = useRef(null);
  const [featured, ...rest] = BLOG_POSTS;

  const categories = useMemo(() => {
    const counts = new Map();
    BLOG_POSTS.forEach((p) => counts.set(p.frontmatter.category, (counts.get(p.frontmatter.category) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, []);

  // "All" lists everything except the featured post (it's right above);
  // a category lists every post in it, the featured one included.
  const shown = active === "All" ? rest : BLOG_POSTS.filter((p) => p.frontmatter.category === active);
  const popupPost = BLOG_POSTS.find((p) => p.slug === POPUP_SOURCE);

  const pick = (category) => {
    setActive(category);
    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="relative bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(780px_440px_at_78%_14%,#f6ecd6_0%,#f1ede2_45%,transparent_100%)] dark:bg-[radial-gradient(780px_440px_at_78%_14%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <div className="relative mx-auto max-w-[1180px] px-5 py-12 sm:px-8 lg:px-12 lg:py-14">
        <Seo
          title="FINAIW Blog: Investing, Saving & Money Guides"
          description="FINAIW's blog: clear, number-first articles on investing, saving, retirement and goal planning, with worked examples you can check yourself."
          path="/blog"
          keywords="personal finance blog, investing articles, how to invest, financial planning blog"
          jsonLd={breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
          ])}
        />

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_540px]">
          <div>
            <span className="inline-block rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]">
              Blog · {BLOG_POSTS.length} articles
            </span>
            <h1 className="font-display mt-4 text-[38px] font-extrabold leading-[1.04] tracking-[-0.03em] text-[#111814] dark:text-[#eef1ec] sm:text-[54px]">
              Real numbers, <span className="text-[#047857] dark:text-[#34d399]">not advice columns.</span>
            </h1>
            <p className="mt-4 max-w-[52ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
              Worked examples and real figures on investing, saving and planning, reviewed by our team before
              anything goes out.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {categories.map(([category, count]) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => pick(category)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#111814]/12 bg-[#ffffff] px-3.5 py-1.5 text-[13px] font-medium text-[#111814]/75 transition hover:border-[#111814]/30 dark:border-[#eef1ec]/12 dark:bg-[#0f1714] dark:text-[#eef1ec]/75 dark:hover:border-[#eef1ec]/30"
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: colorOf(category) }} />
                  {category}
                  <span className="font-mono-tech text-[12px] font-semibold tabular-nums">{count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:block">
            <Animated3D
              name="blog-popup"
              label="3D pop-up article: seven pillars, each 1 million at 8% a year. Green is what you put in, gold is growth; growth rises from 35% of it over 10 years to 86% over 40 years."
              className="-my-12 -mr-8"
            />
            {popupPost && (
              <Link
                to={`/blog/${popupPost.slug}`}
                className="absolute -bottom-6 left-0 max-w-[250px] -translate-x-[30%] rounded-2xl bg-[#ffffff]/95 px-4 py-3 shadow-[0_16px_34px_-14px_rgba(60,50,20,0.35)] transition hover:-translate-y-0.5 dark:bg-[#13201b]/95 dark:shadow-none dark:ring-1 dark:ring-[#eef1ec]/10"
              >
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.05em] text-[#111814]/50 dark:text-[#eef1ec]/50">
                  From the article
                </p>
                <p className="mt-1 text-[13px] leading-5 text-[#111814] dark:text-[#eef1ec]">
                  1 million at 8%: after 40 years,{" "}
                  <span className="font-mono-tech font-semibold text-[#9a6a06] dark:text-[#f2c14e]">86%</span> of it is growth.
                </p>
                <p className="mt-1.5 text-[12.5px] font-semibold text-[#047857] dark:text-[#34d399]">Read it →</p>
              </Link>
            )}
          </div>
        </div>

        {BLOG_POSTS.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-[#111814]/10 p-6 text-center text-[13px] font-medium text-[#111814]/60 dark:border-[#eef1ec]/10 dark:text-[#eef1ec]/50">
            No posts yet — check back soon.
          </p>
        ) : (
          <>
            <div className="mt-12">
              <FeaturedPost post={featured} />
            </div>

            <div ref={listRef} className="mt-14 scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className="font-display text-[26px] font-extrabold tracking-[-0.02em] text-[#111814] dark:text-[#eef1ec] sm:text-[30px]">
                  {active === "All" ? "More articles" : active}
                </h2>
                <span className="font-mono-tech text-[12px] tabular-nums text-[#111814]/60 dark:text-[#eef1ec]/50">
                  {shown.length} article{shown.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
                {["All", ...categories.map(([c]) => c)].map((category) => {
                  const on = active === category;
                  const c = category === "All" ? null : colorOf(category);
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setActive(category)}
                      style={on && c ? { borderColor: c, boxShadow: `0 0 0 3px ${c}24` } : undefined}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition ${
                        on && !c
                          ? "border-[#111814] bg-[#111814] text-white dark:border-[#eef1ec] dark:bg-[#eef1ec] dark:text-[#0b1210]"
                          : on
                            ? "bg-[#ffffff] text-[#111814] dark:bg-[#0f1714] dark:text-[#eef1ec]"
                            : "border-[#111814]/12 bg-[#ffffff] text-[#111814]/70 hover:border-[#111814]/30 dark:border-[#eef1ec]/12 dark:bg-[#0f1714] dark:text-[#eef1ec]/70 dark:hover:border-[#eef1ec]/30"
                      }`}
                    >
                      {c && <span className="h-2 w-2 rounded-full" style={{ background: c }} />}
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((post) => (
                  <PostCard key={post.slug} post={post} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
