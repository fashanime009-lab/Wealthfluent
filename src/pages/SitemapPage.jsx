import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";

const sitemapSections = [
  {
    title: "Home & About",
    pages: [
      { name: "Home", path: "/", description: "Main landing page" },
      { name: "About Us", path: "/about", description: "Learn about FINAIW" },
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
    title: "Tools & Resources",
    pages: [
      { name: "All Tools", path: "/tools", description: "Browse all tools" },
      {
        name: "How Am I Doing Financially for My Age?",
        path: "/how-am-i-doing-financially-for-my-age",
        description: "A 5-point financial check for your age, with the Wealth Age Calculator",
      },
      {
        name: "How Much Do You Need to Earn to Be in Canada's Top 1%?",
        path: "/top-1-percent-income-canada",
        description: "Canada's top 1%, 0.1% and 0.01% income cutoffs, with a quick income check",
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
      { name: "Financial Goal Planner", path: "/financial-goal-planner", description: "Optimizes your budget across every goal at once" },
      { name: "Investment Risk Analyzer", path: "/investment-risk-analyzer", description: "Risk profile reconciled against your real finances" },
      { name: "Financial Health Checkup", path: "/financial-health-checkup", description: "A composite financial health score out of 100" },
      { name: "Debt Payoff Strategy Planner", path: "/debt-payoff-planner", description: "Snowball vs avalanche, simulated month by month" },
      { name: "Goals", path: "/goals", description: "Track your savings goals" },
      { name: "Financial Profile", path: "/financial-profile", description: "Update your financial profile" },
      { name: "Insights", path: "/insights", description: "Personalized financial insights" },
    ],
  },
  {
    title: "Learning Center",
    pages: [
      { name: "Learn", path: "/learn", description: "Daily financial lessons" },
    ],
  },
  {
    title: "Blog",
    pages: [
      { name: "Blog", path: "/blog", description: "Real numbers on investing, saving and planning" },
      {
        name: "How Much Do You Need to Invest Each Month to Become a Millionaire?",
        path: "/blog/how-much-to-invest-to-become-a-millionaire",
        description: "Monthly investment needed to reach 1 million in 10 to 40 years",
      },
      {
        name: "EMI for Every Loan Amount: The Complete Table by Rate and Tenure",
        path: "/blog/emi-for-every-loan-amount",
        description: "EMI for any loan amount, rate and tenure, in any currency",
      },
      {
        name: "How Much Should You Invest for Retirement, by Age?",
        path: "/blog/how-much-to-save-for-retirement-by-age",
        description: "Monthly retirement investment needed, by the age you start",
      },
      {
        name: "The Janitor Who Died With $8 Million (and the Banker Who Went Broke)",
        path: "/blog/build-wealth-on-an-average-salary",
        description: "True stories and the 5 money habits that matter more than salary",
      },
      {
        name: "Negative News Screening in Finance: Build a Defensible Risk-Based Program",
        path: "/blog/negative-news-screening",
        description: "Adverse media screening for financial firms, from scope to audit trail",
      },
      {
        name: "Net Worth by Age: What's Normal, and Are You Behind?",
        path: "/blog/net-worth-by-age",
        description: "Median and average net worth by age, from the newest Fed data",
      },
      {
        name: "How Much Term Insurance Do You Need? A Simple Way to Work It Out",
        path: "/blog/how-much-term-insurance-do-i-need",
        description: "Three ways to work out your cover, with a worked example",
      },
      {
        name: "How to Choose an ESG Fund: 8 Checks Before You Invest",
        path: "/blog/how-to-choose-an-esg-fund",
        description: "What to check in an ESG fund before you buy, plus picking ESG stocks",
      },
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

const totalPages = sitemapSections.reduce((sum, section) => sum + section.pages.length, 0);

// A real slugify, not just a whitespace swap — "Tools & Resources" and
// "Home & About" both contain "&", which produced ids like
// "tools-&-resources". That's a valid HTML id, but not a valid unescaped
// CSS selector, and document.querySelector() in ScrollToTop.jsx throws a
// SyntaxError on it — an uncaught error there crashes the whole React
// tree, so clicking either of these quick-links blanked the entire page.
const sectionAnchor = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

export default function SitemapPage() {
  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
      <Seo
        title="Sitemap"
        description="Every page on FINAIW in one place: all free financial calculators, decision verdicts, planning tools, lessons, blog posts and legal pages."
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
        <span className="text-[13px] font-semibold text-[#047857] dark:text-[#34d399]">Sitemap</span>
        <h1 className="font-display mt-2 max-w-lg text-[34px] font-extrabold leading-[1.15] tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec] sm:text-[42px]">
          Site navigation
        </h1>
        <p className="mt-4 max-w-[58ch] text-[15px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
          Explore all pages on FINAIW — from calculators and tools to learning resources and legal
          information.
        </p>
        <p className="font-mono-tech mt-2 text-[12.5px] tabular-nums text-[#111814]/60 dark:text-[#eef1ec]/50">
          {totalPages} pages across {sitemapSections.length} categories
        </p>

        {/* Quick links — plain text tabs, not pills */}
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-b border-[#111814]/10 pb-4 dark:border-[#eef1ec]/10">
          {sitemapSections.map((section) => (
            <a
              key={section.title}
              href={`#${sectionAnchor(section.title)}`}
              className="text-[14px] font-semibold text-[#111814]/60 transition hover:text-[#111814]/70 dark:text-[#eef1ec]/50 dark:hover:text-[#eef1ec]/70"
            >
              {section.title}
            </a>
          ))}
        </div>

        {/* Sitemap sections — a dense list, not a card grid */}
        <div className="mt-4">
          {sitemapSections.map((section) => (
            <div
              key={section.title}
              id={sectionAnchor(section.title)}
              className="scroll-mt-24 border-b border-[#111814]/10 last:border-b-0 dark:border-[#eef1ec]/10"
            >
              <h2 className="pt-8 text-[13px] font-semibold text-[#111814]/60 dark:text-[#eef1ec]/50">
                {section.title} ({section.pages.length})
              </h2>
              <div className="divide-y divide-[#111814]/8 dark:divide-[#eef1ec]/8">
                {section.pages.map((page) => (
                  <Link
                    key={page.path}
                    to={page.path}
                    className="flex items-baseline justify-between gap-6 py-4 transition-opacity hover:opacity-70"
                  >
                    <span className="min-w-0 flex-shrink-0 text-[14px] font-semibold text-[#111814] dark:text-[#eef1ec]">
                      {page.name}
                    </span>
                    <span className="min-w-0 truncate text-right text-[12.5px] text-[#111814]/60 dark:text-[#eef1ec]/50">
                      {page.description}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Help note */}
        <p className="mt-10 max-w-[68ch] text-[13.5px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/55">
          If you can't find what you need, please visit our{" "}
          <Link
            to="/help"
            className="font-semibold text-[#111814] underline decoration-[#111814]/25 underline-offset-4 dark:text-[#eef1ec] dark:decoration-[#eef1ec]/25"
          >
            Help Center
          </Link>{" "}
          or{" "}
          <Link
            to="/contact"
            className="font-semibold text-[#111814] underline decoration-[#111814]/25 underline-offset-4 dark:text-[#eef1ec] dark:decoration-[#eef1ec]/25"
          >
            Contact Us
          </Link>
          .
        </p>

        <p className="mt-4 max-w-[68ch] text-[12px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/50">
          This sitemap is also available in machine-readable format for search engines and crawlers
          at <code className="text-[#111814]/60 dark:text-[#eef1ec]/60">/sitemap.xml</code>.
        </p>
      </div>
    </div>
  );
}
