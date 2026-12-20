import { LESSONS } from "../lessons";

/**
 * One entry per calculator page, keyed by its route. An entry does two jobs:
 *
 *   1. It is what OTHER pages show when they link here — `label` is the
 *      anchor text (kept equal to the page's own H1, so a link and its
 *      destination name the same thing) and `summary` is the note beside it.
 *   2. It is what THIS page's <RelatedLinks /> block shows: `lesson` is a
 *      slug from src/data/lessons.js, `calculator` is another entry's key and
 *      `guide` is a key (or list of keys) of GUIDE_LINKS below. Any may be left out — the
 *      block only renders what exists.
 *
 * So adding a calculator is one entry here plus a <RelatedLinks /> in the
 * page. Adding a lesson needs nothing here until a calculator points at it.
 *
 * Anchor text for the two "goal planner" pages is deliberately distinct.
 * /goal-planner (retirement corpus) and /financial-goal-planner (splits a
 * monthly budget across several goals) have near-identical names on the
 * pages themselves, so never link to either as just "Goal Planner".
 */
export const CALCULATOR_RECOMMENDATIONS = {
  // ── Interest & Loan ────────────────────────────────────────────────
  "/emi-calculator": {
    label: "Loan EMI Calculator",
    summary: "Monthly payment, total interest and total cost for any loan amount, rate and tenure.",
    lesson: "home-loan-basics",
    calculator: "/home-affordability-calculator",
  },
  "/future-value-calculator": {
    label: "Future Value (Compound Interest) Calculator",
    summary: "What a lump sum grows to at a compound annual rate.",
    lesson: "compound-interest",
    calculator: "/sip-calculator",
  },
  "/power-of-compounding": {
    label: "Power of Compounding Calculator",
    summary: "Compound interest next to simple interest on the same numbers, so the gap is a figure, not a phrase.",
    lesson: "compound-interest",
    calculator: "/future-value-calculator",
  },
  "/cost-of-delay-calculator": {
    label: "Cost of Delay Calculator",
    summary: "What delaying your monthly investment by a few years actually costs in final value.",
    lesson: "compound-interest",
    calculator: "/sip-calculator",
  },
  "/rate-of-return-calculator": {
    label: "Rate of Return Calculator",
    summary: "The annualized return between a starting and an ending value.",
    lesson: "understanding-cagr",
    calculator: "/cagr-calculator",
  },
  "/bond-yield-calculator": {
    label: "Bond Yield Calculator",
    summary: "Current yield and approximate yield to maturity from price, coupon and years.",
    lesson: "market-basics",
    calculator: "/cagr-calculator",
  },
  "/fd-calculator": {
    label: "Fixed Deposit Calculator",
    summary: "Maturity value and interest earned on a fixed deposit, at your compounding frequency.",
    lesson: "compound-interest",
    calculator: "/rd-calculator",
  },
  "/rd-calculator": {
    label: "RD Calculator",
    summary: "Maturity value and interest earned on a recurring deposit, from a fixed monthly deposit.",
    lesson: "compound-interest",
    calculator: "/fd-calculator",
  },
  "/gst-calculator": {
    label: "GST Calculator",
    summary: "Add GST to a base amount, or work it out of a GST-inclusive price.",
    lesson: "understanding-gst",
    calculator: "/hra-calculator",
  },
  "/hra-calculator": {
    label: "HRA Calculator",
    summary: "Your tax-exempt HRA — the lowest of three figures, not simply what you receive or pay.",
    lesson: "salary-structuring-and-tax",
    calculator: "/gst-calculator",
  },
  "/gratuity-calculator": {
    label: "Gratuity Calculator",
    summary: "Your gratuity entitlement from your last drawn salary and years of service.",
    lesson: "retirement-planning",
    calculator: "/retirement-calculator",
  },
  "/ppf-calculator": {
    label: "PPF Calculator",
    summary: "Maturity value of your Public Provident Fund contributions, fully tax-free.",
    lesson: "nps-vs-ppf-vs-epf",
    calculator: "/retirement-calculator",
  },
  "/home-affordability-calculator": {
    label: "Home Affordability Calculator",
    summary: "Whether a property price fits your income, from the EMI and debt-to-income ratios.",
    lesson: "home-loan-basics",
    calculator: "/emi-calculator",
  },

  // ── Investment Planning ────────────────────────────────────────────
  "/sip-calculator": {
    label: "SIP Calculator",
    summary: "What a recurring monthly investment grows to over time.",
    lesson: "sip-vs-lump-sum",
    calculator: "/step-up-sip-calculator",
  },
  "/goal-sip": {
    label: "Goal SIP Calculator",
    summary: "The monthly SIP needed to reach a target amount.",
    lesson: "sip-vs-lump-sum",
    calculator: "/sip-calculator",
  },
  "/lumpsum-calculator": {
    label: "Lumpsum Calculator",
    summary: "What a one-time investment grows to, compounded monthly.",
    lesson: "sip-vs-lump-sum",
    calculator: "/sip-calculator",
  },
  "/step-up-sip-calculator": {
    label: "Step-Up SIP Calculator",
    summary: "A SIP that increases every year, against a flat SIP of the same starting amount.",
    lesson: "sip-vs-lump-sum",
    calculator: "/lumpsum-calculator",
  },
  "/inflation-calculator": {
    label: "Inflation Calculator",
    summary: "What today's expenses will cost in future, and how much purchasing power you lose.",
    lesson: "understanding-inflation",
    calculator: "/retirement-calculator",
  },
  "/cagr-calculator": {
    label: "CAGR Calculator",
    summary: "The compound annual growth rate between two values.",
    lesson: "understanding-cagr",
    calculator: "/rate-of-return-calculator",
  },

  // ── Retirement ─────────────────────────────────────────────────────
  "/retirement-calculator": {
    label: "Retirement Calculator",
    summary: "The corpus a fixed monthly investment builds by the time you retire.",
    lesson: "retirement-planning",
    calculator: "/fire-calculator",
  },
  "/fire-calculator": {
    label: "FIRE Calculator",
    summary: "Your FIRE number at 25× expenses, and how close your investments get you.",
    lesson: "fire-movement-basics",
    calculator: "/retirement-calculator",
  },
  "/annual-retirement-income": {
    label: "Annual Retirement Income Calculator",
    summary: "The yearly income a retirement corpus can pay out over the retirement period.",
    lesson: "retirement-planning",
    calculator: "/swp-calculator",
  },
  "/swp-calculator": {
    label: "SWP Calculator",
    summary: "How long a lump sum lasts with a fixed monthly withdrawal — or whether it's sustainable forever.",
    lesson: "retirement-planning",
    calculator: "/annual-retirement-income",
  },
  "/retirement-investment-tracker": {
    label: "Retirement Investment Tracker",
    summary: "Year-by-year targets against actual contributions, with progress and variance.",
    lesson: "retirement-planning",
    calculator: "/retirement-calculator",
  },

  // ── Wealth & Goals ─────────────────────────────────────────────────
  "/networth-calculator": {
    label: "Net Worth Calculator",
    summary: "Your net worth from itemised assets and liabilities.",
    lesson: "net-worth-tracking",
    calculator: "/net-worth-percentile",
  },
  "/goal-planner": {
    label: "Retirement Corpus Planner",
    summary: "The corpus you need to retire, with inflation, life expectancy and returns by asset class.",
    lesson: "nps-vs-ppf-vs-epf",
    calculator: "/retirement-calculator",
  },
  "/emergency-fund-calculator": {
    label: "Emergency Fund Calculator",
    summary: "The safety net to hold, your shortfall, and how many months you're covered today.",
    lesson: "emergency-funds",
  },
  "/wealth-age-calculator": {
    label: "Wealth Age Calculator",
    summary: "A wealth age and score from your savings rate and net worth, against your real age.",
    lesson: "life-stages-and-asset-allocation",
    calculator: "/networth-calculator",
  },
  "/net-worth-percentile": {
    label: "Global Net Worth Percentile Calculator",
    summary: "Where your net worth ranks among the world's adults.",
    lesson: "net-worth-tracking",
    // No `calculator`: the page already links /networth-calculator and
    // /income-percentile inline, where they're most useful.
    guide: ["/how-am-i-doing-financially-for-my-age", "/am-i-in-the-top-1-percent-globally"],
  },
  "/income-percentile": {
    label: "Global Income Percentile Calculator",
    summary: "Where your annual income ranks among the world's adults.",
    lesson: "salary-structuring-and-tax",
    // No `calculator`: the page already links /net-worth-percentile inline.
    guide: ["/top-1-percent-income-usa", "/top-1-percent-income-uk", "/top-1-percent-income-canada", "/top-1-percent-income-australia"],
  },

  // ── Advanced tool that other pages may link to (no block of its own) ─
  "/financial-goal-planner": {
    label: "Multi-Goal Budget Optimizer",
    summary: "Splits a monthly budget across several goals at once and compares the result with simpler strategies.",
  },
};

// Guide pages (content/pages/*.md) a calculator page can point to with
// `guide`. label is the anchor text.
export const GUIDE_LINKS = {
  "/how-am-i-doing-financially-for-my-age": {
    label: "How am I doing financially for my age?",
    summary: "A 5-point check of your net worth, retirement savings, savings rate, emergency fund and debt.",
  },
  "/am-i-in-the-top-1-percent-globally": {
    label: "What net worth puts you in the global top 1%?",
    summary: "The net worth needed for the world's top 50%, 10% and 1%, from UBS Global Wealth Report data.",
  },
  "/top-1-percent-income-usa": {
    label: "What it takes to join America's top 1%",
    summary: "The IRS's 2023 income cutoffs from the top 50% to the top 0.01%, with a quick income check.",
  },
  "/top-1-percent-income-uk": {
    label: "What it takes to join the UK's top 1%",
    summary: "HMRC's income needed for the top 50%, 10%, 5% and 1% of taxpayers, with a quick income check.",
  },
  "/top-1-percent-income-australia": {
    label: "What it takes to join Australia's top 1%",
    summary: "The ATO's 2023–24 taxable income needed for the top 50%, 10%, 5% and 1%, with a quick income check.",
  },
  "/top-1-percent-income-canada": {
    label: "What it takes to join Canada's top 1%",
    summary: "Statistics Canada's 2023 cutoffs for the top 1%, 0.1% and 0.01%, with a quick income check.",
  },
};

const lessonBySlug = new Map(LESSONS.map((lesson) => [lesson.slug, lesson]));

// The route may arrive with a trailing slash (or, during prerender, not).
const normalize = (path) => (path.length > 1 ? path.replace(/\/+$/, "") : path);

/**
 * The links a calculator page should show, as
 * [{ kind, to, label, note }] — a lesson first, then a calculator. Unknown
 * routes, unknown lesson slugs and unknown calculator targets are skipped
 * rather than throwing, so a typo here can never blank a page.
 */
export function getCalculatorRelated(path) {
  const entry = CALCULATOR_RECOMMENDATIONS[normalize(path)];
  if (!entry) return [];

  const items = [];

  const lesson = entry.lesson && lessonBySlug.get(entry.lesson);
  if (lesson) {
    items.push({ kind: "Lesson", to: `/learn/${lesson.slug}`, label: lesson.title, note: lesson.summary });
  }

  const target = entry.calculator && CALCULATOR_RECOMMENDATIONS[entry.calculator];
  if (target) {
    items.push({ kind: "Calculator", to: entry.calculator, label: target.label, note: target.summary });
  }

  // `guide` is one guide path or a list of them.
  for (const path of [].concat(entry.guide || [])) {
    const guide = GUIDE_LINKS[path];
    if (guide) items.push({ kind: "Guide", to: path, label: guide.label, note: guide.summary });
  }

  return items;
}
