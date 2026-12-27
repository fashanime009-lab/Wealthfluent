import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { BLOG_POSTS } from "@/blog/posts";
import { LESSONS } from "@/data/lessons";

const sitemapSections = [
  {
    title: "Main pages",
    pages: [
      { name: "Home", path: "/", description: "Main landing page" },
      { name: "Blog", path: "/blog", description: "Real numbers on investing, saving and planning" },
      { name: "About Us", path: "/about", description: "Who runs FINAIW, how to check our numbers, and what we got wrong" },
      { name: "Contact Us", path: "/contact", description: "Get in touch" },
      { name: "Help Center", path: "/help", description: "FAQs and support" },
      { name: "Feedback", path: "/feedback", description: "Share your thoughts" },
      { name: "Settings", path: "/settings", description: "Preferences and data controls" },
    ],
  },
  {
    title: "Calculators",
    pages: [
      { name: "All Calculators", path: "/calculators", description: "Browse all calculators" },
      { name: "SIP Calculator", path: "/sip-calculator", description: "Estimate mutual fund SIP returns" },
      { name: "Goal SIP Calculator", path: "/goal-sip", description: "Find SIP needed for your goal" },
      { name: "EMI Calculator", path: "/emi-calculator", description: "Calculate monthly loan payments" },
      { name: "FD Calculator", path: "/fd-calculator", description: "Estimate fixed deposit returns" },
      { name: "CAGR Calculator", path: "/cagr-calculator", description: "Measure annual growth rate" },
      { name: "GST Calculator", path: "/gst-calculator", description: "Add or remove GST" },
      { name: "RD Calculator", path: "/rd-calculator", description: "Estimate recurring deposit maturity value" },
      { name: "PPF Calculator", path: "/ppf-calculator", description: "Estimate Public Provident Fund maturity value" },
      { name: "HRA Calculator", path: "/hra-calculator", description: "Calculate your tax-exempt HRA" },
      { name: "Gratuity Calculator", path: "/gratuity-calculator", description: "Estimate your gratuity entitlement" },
      { name: "Inflation Calculator", path: "/inflation-calculator", description: "See inflation impact" },
      { name: "Future Value Calculator", path: "/future-value-calculator", description: "Compound interest growth" },
      { name: "Rate of Return Calculator", path: "/rate-of-return-calculator", description: "Calculate annualized returns" },
      { name: "Bond Yield Calculator", path: "/bond-yield-calculator", description: "Calculate bond yields" },
      { name: "Net Worth Calculator", path: "/networth-calculator", description: "Track assets and liabilities" },
      { name: "Emergency Fund Calculator", path: "/emergency-fund-calculator", description: "Plan your safety net" },
      { name: "Home Affordability Calculator", path: "/home-affordability-calculator", description: "Check whether a property fits your income" },
      { name: "Wealth Age Calculator", path: "/wealth-age-calculator", description: "Compare your financial age to your real age" },
      { name: "Global Net Worth Percentile", path: "/net-worth-percentile", description: "How your net worth compares to the whole world" },
      { name: "Global Income Percentile", path: "/income-percentile", description: "How your income compares to the whole world" },
      { name: "Retirement Calculator", path: "/retirement-calculator", description: "Plan retirement wealth" },
      { name: "Annual Retirement Income", path: "/annual-retirement-income", description: "Calculate retirement income" },
      { name: "Retirement Investment Tracker", path: "/retirement-investment-tracker", description: "Track retirement investments" },
      { name: "FIRE Calculator", path: "/fire-calculator", description: "Financial Independence, Retire Early" },
      { name: "SWP Calculator", path: "/swp-calculator", description: "How long a lump sum lasts with regular withdrawals" },
      { name: "Power of Compounding Calculator", path: "/power-of-compounding", description: "Simple vs compound interest, side by side" },
      { name: "Cost of Delay Calculator", path: "/cost-of-delay-calculator", description: "What waiting to invest actually costs" },
      { name: "Lumpsum Calculator", path: "/lumpsum-calculator", description: "What a one-time investment grows to" },
      { name: "Step-Up SIP Calculator", path: "/step-up-sip-calculator", description: "A SIP that increases every year, vs a flat SIP" },
      { name: "Retirement Corpus Planner", path: "/goal-planner", description: "Plan with asset allocation" },
    ],
  },
  {
    title: "Verdicts",
    pages: [
      { name: "All Verdicts", path: "/verdict", description: "Browse all verdict tools" },
      { name: "Rent vs Buy", path: "/verdict/rent-vs-buy", description: "Should you rent or buy a home" },
      { name: "Debt vs Invest", path: "/verdict/debt-vs-invest", description: "Pay off debt or invest first" },
      { name: "Lease vs Buy a Car", path: "/verdict/lease-vs-buy-car", description: "Compare leasing vs buying a car" },
      { name: "Do You Need Insurance", path: "/verdict/insurance-need", description: "Check if you need life insurance" },
      { name: "Term Insurance vs Endowment/ULIP", path: "/verdict/term-vs-endowment", description: "Compare a term plan plus investing against a bundled policy" },
    ],
  },
  {
    title: "Tools & guides",
    pages: [
      { name: "All Tools", path: "/tools", description: "Browse all tools" },
      {
        name: "How Am I Doing Financially for My Age?",
        path: "/how-am-i-doing-financially-for-my-age",
        description: "A 5-point financial check for your age, with the Wealth Age Calculator",
      },
      {
        name: "Am I in the Top 1% in India? What It Takes in Income and Wealth",
        path: "/am-i-in-the-top-1-percent-india",
        description: "India's top 10%, 1% and 0.1% income and wealth cutoffs, with a quick check",
      },
      {
        name: "How Much Do You Need to Earn to Be in the Top 1% in the US?",
        path: "/top-1-percent-income-usa",
        description: "IRS income cutoffs from the top 50% to the top 0.01%, with a quick income check",
      },
      {
        name: "How Much Do You Need to Earn to Be in the UK's Top 1%?",
        path: "/top-1-percent-income-uk",
        description: "HMRC income cutoffs for the top 50%, 10%, 5% and 1% of taxpayers, with a quick income check",
      },
      {
        name: "How Much Do You Need to Earn to Be in Canada's Top 1%?",
        path: "/top-1-percent-income-canada",
        description: "Canada's top 1%, 0.1% and 0.01% income cutoffs, with a quick income check",
      },
      {
        name: "How Much Do You Need to Earn to Be in Australia's Top 1%?",
        path: "/top-1-percent-income-australia",
        description: "ATO taxable income cutoffs for the top 50%, 10%, 5% and 1% of taxpayers, with a quick income check",
      },
      {
        name: "Am I in the Top 1% Globally? What It Takes in Net Worth",
        path: "/am-i-in-the-top-1-percent-globally",
        description: "The net worth needed for the world's top 50%, 10% and 1%",
      },
      {
        name: "Net Worth by Age in Canada: What's Typical, and Where Do You Stand?",
        path: "/net-worth-by-age-canada",
        description: "Statistics Canada's 2023 median net worth by age and province",
      },
      {
        name: "Net Worth by Age in the US: What's Typical, and Where Do You Stand?",
        path: "/net-worth-by-age-usa",
        description: "The Federal Reserve's 2025 median and average net worth by age",
      },
      {
        name: "Net Worth by Age in the UK: What's Typical, and Where Do You Stand?",
        path: "/net-worth-by-age-uk",
        description: "ONS median household wealth by age, with property and pensions",
      },
      {
        name: "Net Worth by Age in Australia: What's Typical, and Where Do You Stand?",
        path: "/net-worth-by-age-australia",
        description: "ABS median household net worth by age, with home and super",
      },
      { name: "50/30/20 Budget Planner", path: "/budget-planner", description: "Your needs, wants and savings, and what to do on payday" },
      { name: "Money Calendar", path: "/money-calendar", description: "Bills and paydays on their dates, and what you can spend until payday" },
      { name: "Financial Goal Planner", path: "/financial-goal-planner", description: "What to save for each goal, month by month" },
      { name: "Investment Risk Analyzer", path: "/investment-risk-analyzer", description: "Play through a real crash and find how much to hold in shares" },
      { name: "Financial Health Checkup", path: "/financial-health-checkup", description: "Your score out of 100, what to do next, and how it changes" },
      { name: "Debt Payoff Strategy Planner", path: "/debt-payoff-planner", description: "Snowball vs avalanche, simulated month by month" },
      { name: "Goals", path: "/goals", description: "Track your savings goals" },
      { name: "Trips", path: "/trips", description: "Plan trips, track spending and split costs with friends" },
      { name: "Financial Profile", path: "/financial-profile", description: "Update your financial profile" },
      { name: "Insights", path: "/insights", description: "Personalized financial insights" },
    ],
  },
  {
    title: "Lessons",
    // Every lesson, straight from src/data/lessons.js, so a new lesson shows up here on its own.
    pages: [
      { name: "Learn", path: "/learn", description: "Daily financial lessons" },
      ...LESSONS.map((lesson) => ({
        name: lesson.title,
        path: `/learn/${lesson.slug}`,
        description: `${lesson.category} · ${lesson.readTime}`,
      })),
    ],
  },
  {
    title: "Legal",
    pages: [
      { name: "Privacy Policy", path: "/privacy-policy", description: "How we protect your data" },
      { name: "Disclaimer", path: "/disclaimer", description: "Legal disclaimer" },
      { name: "Terms of Service", path: "/terms-of-service", description: "Terms for using FINAIW" },
    ],
  },
];

// Blog posts grouped by the year they were published, newest year first.
// BLOG_POSTS is already sorted newest first, so each year's list is too.
const postsByYear = BLOG_POSTS.reduce((years, post) => {
  const year = (post.frontmatter.datePublished || "").slice(0, 4) || "Undated";
  (years[year] ||= []).push(post);
  return years;
}, {});
const postYears = Object.keys(postsByYear).sort((a, b) => (a < b ? 1 : -1));

// "2026-12-02" -> "Dec 2", read straight from the string (no Date object, so no timezone shift).
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function shortDate(isoDate) {
  const [, month, day] = (isoDate || "").split("-").map(Number);
  if (!month || !day) return "";
  return `${SHORT_MONTHS[month - 1]} ${day}`;
}

const linkClass =
  "font-medium text-[#111814] underline decoration-[#111814]/30 underline-offset-4 transition hover:decoration-[#111814] dark:text-[#eef1ec] dark:decoration-[#eef1ec]/30 dark:hover:decoration-[#eef1ec]";
const headingClass =
  "font-display mt-12 text-[22px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec] sm:text-[26px]";

export default function SitemapPage() {
  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
      <Seo
        title="Sitemap"
        description="Every page on FINAIW in one place: blog posts by date, all free financial calculators, decision verdicts, planning tools, lessons and legal pages."
        path="/sitemap"
        keywords="sitemap, FINAIW, site navigation, financial calculators, tools"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Sitemap - FINAIW",
          description: "Complete sitemap of FINAIW showing all available pages.",
          url: "https://www.finaiw.com/sitemap",
        }}
      />

      <div className="mx-auto max-w-[900px] px-5 py-16 sm:px-8 lg:px-12">
        <h1 className="font-display text-[34px] font-extrabold leading-[1.15] tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec] sm:text-[42px]">
          Sitemap
        </h1>

        {/* Year links, like a post archive */}
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
          {postYears.map((year) => (
            <a key={year} href={`#posts-${year}`} className={linkClass}>
              {year}
            </a>
          ))}
        </div>

        {postYears.map((year) => (
          <section key={year} id={`posts-${year}`} className="scroll-mt-24">
            <h2 className={headingClass}>Posts from {year}</h2>
            <ul className="mt-4 space-y-3 text-[15px] leading-6">
              {postsByYear[year].map((post) => (
                <li key={post.slug} className="flex gap-3">
                  <time
                    dateTime={post.frontmatter.datePublished}
                    className="w-[52px] flex-shrink-0 text-[#111814]/60 tabular-nums dark:text-[#eef1ec]/55"
                  >
                    {shortDate(post.frontmatter.datePublished)}
                  </time>
                  <Link to={`/blog/${post.slug}`} className={linkClass}>
                    {post.frontmatter.h1 || post.frontmatter.seoTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {sitemapSections.map((section) => (
          <section key={section.title}>
            <h2 className={headingClass}>{section.title}</h2>
            <ul className="mt-4 space-y-3 text-[15px] leading-6">
              {section.pages.map((page) => (
                <li key={page.path}>
                  <Link to={page.path} className={linkClass}>
                    {page.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
