import { LESSONS } from "./lessons";

// A flat, searchable index of every real page on FINAIW. Kept as a plain
// data file (not derived from any one page's private list) so the search
// modal doesn't depend on the internal structure of CalculatorsPage or any
// other single page.
export const searchIndex = [
  // Core pages
  { title: "Home", description: "FINAIW homepage", path: "/", category: "Page" },
  { title: "About Us", description: "Who runs FINAIW, how to check our numbers, and what we got wrong", path: "/about", category: "Page" },
  { title: "Contact Us", description: "Get in touch with FINAIW", path: "/contact", category: "Page" },
  { title: "Help Center", description: "FAQs and support", path: "/help", category: "Page" },
  { title: "Feedback", description: "Share suggestions, bugs, or feature requests", path: "/feedback", category: "Page" },
  { title: "Settings", description: "Currency, theme, and privacy & data controls", path: "/settings", category: "Page" },
  { title: "Sitemap", description: "Every page on FINAIW in one place", path: "/sitemap", category: "Page" },

  // Calculators
  { title: "All Calculators", description: "Browse every financial calculator", path: "/calculators", category: "Calculator" },
  { title: "SIP Calculator", description: "Estimate mutual fund SIP returns", path: "/sip-calculator", category: "Calculator" },
  { title: "Goal SIP Calculator", description: "Find the monthly SIP needed for your goal", path: "/goal-sip", category: "Calculator" },
  { title: "EMI Calculator", description: "Calculate monthly loan payments", path: "/emi-calculator", category: "Calculator" },
  { title: "FD Calculator", description: "Estimate fixed deposit maturity value", path: "/fd-calculator", category: "Calculator" },
  { title: "CAGR Calculator", description: "Measure compound annual growth rate", path: "/cagr-calculator", category: "Calculator" },
  { title: "GST Calculator", description: "Add or remove GST from an amount", path: "/gst-calculator", category: "Calculator" },
  { title: "RD Calculator", description: "Estimate recurring deposit maturity value", path: "/rd-calculator", category: "Calculator" },
  { title: "PPF Calculator", description: "Estimate Public Provident Fund maturity value", path: "/ppf-calculator", category: "Calculator" },
  { title: "HRA Calculator", description: "Calculate your tax-exempt HRA", path: "/hra-calculator", category: "Calculator" },
  { title: "Gratuity Calculator", description: "Estimate your gratuity entitlement", path: "/gratuity-calculator", category: "Calculator" },
  { title: "SWP Calculator", description: "How long a lump sum lasts with regular withdrawals", path: "/swp-calculator", category: "Calculator" },
  { title: "Power of Compounding Calculator", description: "Simple vs compound interest, side by side", path: "/power-of-compounding", category: "Calculator" },
  { title: "Cost of Delay Calculator", description: "What waiting to invest actually costs", path: "/cost-of-delay-calculator", category: "Calculator" },
  { title: "Lumpsum Calculator", description: "What a one-time investment grows to", path: "/lumpsum-calculator", category: "Calculator" },
  { title: "Step-Up SIP Calculator", description: "A SIP that increases every year, vs a flat SIP", path: "/step-up-sip-calculator", category: "Calculator" },
  { title: "Inflation Calculator", description: "See how inflation affects your money", path: "/inflation-calculator", category: "Calculator" },
  { title: "Future Value Calculator", description: "Project compound interest growth", path: "/future-value-calculator", category: "Calculator" },
  { title: "Rate of Return Calculator", description: "Calculate annualized returns", path: "/rate-of-return-calculator", category: "Calculator" },
  { title: "Bond Yield Calculator", description: "Calculate current yield and YTM", path: "/bond-yield-calculator", category: "Calculator" },
  { title: "Home Affordability Calculator", description: "Check whether a property fits your income", path: "/home-affordability-calculator", category: "Calculator" },
  { title: "Net Worth Calculator", description: "Track your assets and liabilities", path: "/networth-calculator", category: "Calculator" },
  { title: "Emergency Fund Calculator", description: "Plan your financial safety net", path: "/emergency-fund-calculator", category: "Calculator" },
  { title: "Wealth Age Calculator", description: "Compare your financial age to your real age", path: "/wealth-age-calculator", category: "Calculator" },
  { title: "Global Net Worth Percentile", description: "How your net worth compares to the whole world", path: "/net-worth-percentile", category: "Calculator" },
  { title: "Retirement Calculator", description: "Plan your retirement corpus", path: "/retirement-calculator", category: "Calculator" },
  { title: "Annual Retirement Income", description: "Estimate sustainable retirement income", path: "/annual-retirement-income", category: "Calculator" },
  { title: "Retirement Investment Tracker", description: "Track investments toward retirement", path: "/retirement-investment-tracker", category: "Calculator" },
  { title: "FIRE Calculator", description: "Financial Independence, Retire Early", path: "/fire-calculator", category: "Calculator" },
  { title: "Retirement Corpus Planner", description: "Plan a goal with custom asset allocation", path: "/goal-planner", category: "Calculator" },

  // Verdicts
  { title: "All Verdicts", description: "Browse every verdict tool", path: "/verdict", category: "Verdict" },
  { title: "Rent vs Buy", description: "Should you rent or buy a home", path: "/verdict/rent-vs-buy", category: "Verdict" },
  { title: "Debt vs Invest", description: "Pay off debt or invest first", path: "/verdict/debt-vs-invest", category: "Verdict" },
  { title: "Lease vs Buy a Car", description: "Compare leasing vs buying a car", path: "/verdict/lease-vs-buy-car", category: "Verdict" },
  { title: "Do You Need Insurance", description: "Check if you need life insurance", path: "/verdict/insurance-need", category: "Verdict" },
  { title: "Term Insurance vs Endowment/ULIP", description: "Compare a term plan plus investing against a bundled policy", path: "/verdict/term-vs-endowment", category: "Verdict" },

  // Tools
  { title: "All Tools", description: "Browse all tools", path: "/tools", category: "Tool" },
  { title: "50/30/20 Budget Planner", description: "Split your pay into needs, wants and savings, by month and financial year", path: "/budget-planner", category: "Tool" },
  { title: "Money Calendar", description: "Bills and paydays on their dates, and what you can spend until payday", path: "/money-calendar", category: "Tool" },
  { title: "Financial Goal Planner", description: "Plan several goals from one monthly amount, and see when each is ready", path: "/financial-goal-planner", category: "Tool" },
  { title: "Investment Risk Analyzer", description: "See what a crash would do to your investments, and how much risk fits you", path: "/investment-risk-analyzer", category: "Tool" },
  { title: "Financial Health Checkup", description: "Your score out of 100, what to do next, and how it changes", path: "/financial-health-checkup", category: "Tool" },
  { title: "Debt Payoff Strategy Planner", description: "Snowball vs avalanche debt payoff, simulated month by month", path: "/debt-payoff-planner", category: "Tool" },
  { title: "Goals", description: "Track your savings goals", path: "/goals", category: "Tool" },
  { title: "Trip Planner & Expense Splitter", description: "Plan a trip, track spending, split bills with friends, trip report PDF", path: "/trips", category: "Tool" },
  { title: "Financial Profile", description: "Update your financial profile", path: "/financial-profile", category: "Tool" },
  { title: "Insights", description: "Personalized financial insights", path: "/insights", category: "Tool" },

  // Learning
  { title: "Learn", description: "Daily financial lessons", path: "/learn", category: "Learn" },

  // Legal
  { title: "Privacy Policy", description: "How FINAIW protects your data", path: "/privacy-policy", category: "Page" },
  { title: "Disclaimer", description: "Legal disclaimer", path: "/disclaimer", category: "Page" },
  { title: "Terms of Service", description: "Terms for using FINAIW", path: "/terms-of-service", category: "Page" },

  // Individual lessons — pulled in automatically so new lessons are
  // searchable without touching this file again.
  ...LESSONS.map((lesson) => ({
    title: lesson.title,
    description: lesson.summary,
    path: `/learn/${lesson.slug}`,
    category: "Lesson",
  })),
];
