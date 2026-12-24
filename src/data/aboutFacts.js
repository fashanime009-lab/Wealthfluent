// What the About page says about our data and our mistakes. Keep both lists
// true: add a row when a page starts using a new source, or when a fix
// changes the answers people were given.

export const SOURCES = [
  {
    name: "US Federal Reserve",
    what: "Survey of Consumer Finances 2025",
    href: "https://www.federalreserve.gov/publications/files/scf26.pdf",
    used: { to: "/net-worth-by-age-usa", label: "US net worth by age" },
  },
  {
    name: "Statistics Canada",
    what: "Survey of Financial Security 2023",
    href: "https://www150.statcan.gc.ca/n1/daily-quotidien/241029/t001a-eng.htm",
    used: { to: "/net-worth-by-age-canada", label: "Canadian net worth by age" },
  },
  {
    name: "Australian Bureau of Statistics",
    what: "Household Income and Wealth 2019–20",
    href: "https://www.abs.gov.au/statistics/economy/finance/household-income-and-wealth-australia/2019-20",
    used: { to: "/net-worth-by-age-australia", label: "Australian net worth by age" },
  },
  {
    name: "US Internal Revenue Service",
    what: "Statistics of Income, tax year 2023",
    href: "https://www.irs.gov/pub/irs-soi/23in43ts.xls",
    used: { to: "/top-1-percent-income-usa", label: "Top 1% income in the US" },
  },
  {
    name: "UK HM Revenue & Customs",
    what: "Survey of Personal Incomes 2023 to 2024",
    href: "https://www.gov.uk/government/statistics/percentile-points-from-1-to-99-for-total-income-before-and-after-tax",
    used: { to: "/top-1-percent-income-uk", label: "Top 1% income in the UK" },
  },
  {
    name: "World Inequality Lab",
    what: "Income and Wealth Inequality in India, 1922–2023",
    href: "https://wid.world/www-site/uploads/2024/03/WorldInequalityLab_WP2024_09_Income-and-Wealth-Inequality-in-India-1922-2023_Final.pdf",
    used: { to: "/am-i-in-the-top-1-percent-india", label: "Top 1% in India" },
  },
  {
    name: "UBS",
    what: "Global Wealth Report 2026",
    href: "https://www.ubs.com/global/en/media/display-page-ndp/en-20260630-gwr-2026.html",
    used: { to: "/net-worth-percentile", label: "Global net worth percentile" },
  },
  {
    name: "NYU Stern, Aswath Damodaran",
    what: "Yearly returns on shares, bonds, gold and cash since 1928",
    href: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histretSP.html",
    used: { to: "/investment-risk-analyzer", label: "Investment Risk Analyzer" },
  },
];

export const CORRECTIONS = [
  {
    date: "24 December 2026",
    page: { to: "/investment-risk-analyzer", label: "Investment Risk Analyzer" },
    wrong: "It averaged all your answers, so bold answers could suggest 90% in shares for money needed within 3 years.",
    fixed: "Time, money and nerve are now separate limits, and the lowest one decides.",
  },
  {
    date: "24 December 2026",
    page: { to: "/financial-health-checkup", label: "Financial Health Checkup" },
    wrong: "It judged debt by the whole balance, so an ordinary home loan could score 0 out of 25.",
    fixed: "It now compares your monthly loan payments with your income.",
  },
  {
    date: "24 December 2026",
    page: { to: "/verdict/term-vs-endowment", label: "Term vs Endowment" },
    wrong: "Premiums are paid at the start of a year, but each one missed its first year of growth.",
    fixed: "Payments now go in at the start of the year, as they do in real life. Both sides' totals went up.",
  },
  {
    date: "24 December 2026",
    page: { to: "/verdict/rent-vs-buy", label: "Rent vs Buy" },
    wrong: "The home's value was always one year of growth behind, which tilted close calls towards renting.",
    fixed: "Both sides now grow for the same number of years, and identical choices tie.",
  },
];
