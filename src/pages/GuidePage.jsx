import { Link, Navigate, useLocation } from "react-router-dom";
import Seo, { SITE_URL } from "@/components/seo/Seo";
import { articleSchema, breadcrumbSchema, faqSchema, webPageSchema } from "@/components/seo/schema";
import { getGuideByPath } from "@/guides/guides";
import { formatPostDate } from "@/blog/formatDate";
import { extractFaqItems } from "@/blog/markdownSections";
import { joinReviewers, parseAuthor, parseReviewers } from "@/blog/people";
import PostMarkdown from "@/blog/PostMarkdown";
import WealthAgeCalculator from "@/components/calculators/WealthAgeCalculator";
import CalculatorQuickLinks from "@/components/guide/CalculatorQuickLinks";
import FinancialCheckup from "@/components/calculators/FinancialCheckup";
import CanadaTopIncomeCheck from "@/components/calculators/CanadaTopIncomeCheck";
import TopIncomeCheck from "@/components/calculators/TopIncomeCheck";
import { TOP_INCOME } from "@/data/topIncomeByCountry";
import IndiaTopOnePercentCheck from "@/components/calculators/IndiaTopOnePercentCheck";
import NetWorthPercentileCalculator from "@/components/calculators/NetWorthPercentileCalculator";
import NetWorthByAgeCheck from "@/components/calculators/NetWorthByAgeCheck";
import { NET_WORTH_BY_AGE } from "@/data/netWorthByAge";
import { embedForGuide } from "@/data/embeds";

// Tools a guide can embed, keyed by the name in its Markdown marker line,
// e.g. "[Embed: Wealth Age Calculator]" (matched case-insensitively). These
// are the same components the calculator pages use, not copies.
const EMBEDDABLE_TOOLS = {
  "wealth age calculator": () => <WealthAgeCalculator stacked />,
  "5-point money check": () => <FinancialCheckup />,
  "canada top-income check": () => <CanadaTopIncomeCheck />,
  "us top-income check": () => <TopIncomeCheck data={TOP_INCOME.usa} />,
  "uk top-income check": () => <TopIncomeCheck data={TOP_INCOME.uk} />,
  "australia top-income check": () => <TopIncomeCheck data={TOP_INCOME.australia} />,
  "india top 1% check": () => <IndiaTopOnePercentCheck />,
  "net worth percentile": () => <NetWorthPercentileCalculator compact />,
  "canada net worth by age check": () => <NetWorthByAgeCheck data={NET_WORTH_BY_AGE.canada} />,
  "us net worth by age check": () => <NetWorthByAgeCheck data={NET_WORTH_BY_AGE.usa} />,
  "uk net worth by age check": () => <NetWorthByAgeCheck data={NET_WORTH_BY_AGE.uk} />,
  "australia net worth by age check": () => <NetWorthByAgeCheck data={NET_WORTH_BY_AGE.australia} />,
};

const EMBED_LINE = /^\[Embed: ([^\]]+)\]\s*$/m;

// "2026-11-23" -> "23 November 2026". Guides write {{dataLastChecked}} in
// their Markdown (e.g. under a data table) and keep the date itself in the
// frontmatter, so a yearly data refresh only edits the frontmatter.
function formatLongDate(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * A standalone guide page (content/pages/*.md) at a top-level URL. Same
 * article styling, byline and Article/FAQ schema as a blog post, but it
 * sits under Tools in the breadcrumb and can embed a working tool.
 */
export default function GuidePage() {
  const { pathname } = useLocation();
  const guide = getGuideByPath(pathname);

  if (!guide) return <Navigate to="/tools" replace />;

  const { frontmatter, content, url } = guide;
  const absoluteHeroUrl = `${SITE_URL}${frontmatter.heroImage || "/og-image.png"}`;
  const faqItems = extractFaqItems(content);
  const articleId = `${SITE_URL}${url}#article`;

  // The body's first line repeats the hero image for anyone previewing the
  // raw Markdown; it's rendered once from frontmatter.heroImage below.
  const body = content
    .replace(/^!\[[^\]]*\]\([^)]*\)\s*\n+/, "")
    .replaceAll("{{dataLastChecked}}", frontmatter.dataLastChecked ? formatLongDate(frontmatter.dataLastChecked) : "");
  const marker = body.match(EMBED_LINE);
  const beforeEmbed = marker ? body.slice(0, marker.index) : body;
  const afterEmbed = marker ? body.slice(marker.index + marker[0].length) : null;
  const Tool = marker ? EMBEDDABLE_TOOLS[marker[1].trim().toLowerCase()] : null;
  const embed = embedForGuide(url);
  // `toolFirst: true` puts the intro and the tool above the hero image, for
  // pages people land on to use the tool (e.g. from an ad).
  const hero = frontmatter.heroImage && (
    <img
      src={frontmatter.heroImage}
      alt={frontmatter.heroAlt || frontmatter.h1}
      width={1200}
      height={630}
      className="mt-8 w-full border border-[#111814]/10 dark:border-[#eef1ec]/10"
    />
  );
  const toolFirst = Boolean(frontmatter.toolFirst && Tool && afterEmbed !== null);

  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
      <div className="mx-auto max-w-[720px] px-5 py-16 sm:px-8">
        <Seo
          title={frontmatter.seoTitle}
          appendSiteName={false}
          description={frontmatter.metaDescription}
          path={url}
          type="article"
          image={absoluteHeroUrl}
          keywords={(frontmatter.keywords || []).join(", ")}
          publishedTime={frontmatter.datePublished}
          modifiedTime={frontmatter.dateModified}
          jsonLd={[
            articleSchema({
              title: frontmatter.h1,
              description: frontmatter.metaDescription,
              path: url,
              publishedTime: frontmatter.datePublished,
              modifiedTime: frontmatter.dateModified,
              image: absoluteHeroUrl,
              author: parseAuthor(frontmatter.author),
              id: articleId,
            }),
            webPageSchema({
              path: url,
              name: frontmatter.seoTitle,
              reviewedBy: parseReviewers(frontmatter.reviewedBy || []),
              mainEntityId: articleId,
            }),
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Tools", path: "/tools" },
              { name: frontmatter.h1, path: url },
            ]),
            ...(faqItems.length ? [faqSchema(faqItems)] : []),
          ]}
        />

        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">
          <Link to="/" className="hover:text-[#111814] dark:hover:text-[#eef1ec]">Home</Link>
          <span>›</span>
          <Link to="/tools" className="hover:text-[#111814] dark:hover:text-[#eef1ec]">Tools</Link>
          <span>›</span>
          <span className="truncate text-[#111814]/75 dark:text-[#eef1ec]/70">{frontmatter.h1}</span>
        </nav>

        <h1 className="font-display mt-5 text-[32px] font-extrabold leading-[1.15] tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec] sm:text-[38px]">
          {frontmatter.h1}
        </h1>

        <p className="mt-3 text-[13px] text-[#111814]/60 dark:text-[#eef1ec]/55">
          By {frontmatter.author}
          {frontmatter.reviewedBy?.length > 0 && <> · Reviewed by {joinReviewers(frontmatter.reviewedBy)}</>} · Updated{" "}
          {formatPostDate(frontmatter.dateModified)} · {frontmatter.readTime}
        </p>

        {!toolFirst && hero}

        <div className="prose-blog mt-9 space-y-5 text-[15px] leading-7 text-[#111814]/80 dark:text-[#eef1ec]/80">
          <PostMarkdown>{beforeEmbed}</PostMarkdown>
        </div>

        {afterEmbed !== null && Tool && (
          <div className="my-10">
            <Tool />
            {embed && (
              <p className="mt-2.5 text-right text-[12.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">
                Have a blog or website?{" "}
                <Link to={`/embed#${embed.id}`} className="font-semibold text-[#047857] hover:underline dark:text-[#34d399]">
                  Add this tool to your site, free
                </Link>
              </p>
            )}
          </div>
        )}

        {frontmatter.quickLinks && (
          <div className="-mt-5 mb-10">
            <CalculatorQuickLinks />
          </div>
        )}

        {toolFirst && hero && <div className="mb-9 overflow-hidden rounded-2xl [&_img]:block">{hero}</div>}

        {afterEmbed !== null && (
          <div className="prose-blog space-y-5 text-[15px] leading-7 text-[#111814]/80 dark:text-[#eef1ec]/80">
            <PostMarkdown>{afterEmbed}</PostMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
