// Income needed to reach each top group, by country, from each country's
// official tax statistics. Used by TopIncomeCheck on the
// /top-1-percent-income-<country> guides and their embeds.
//
// `bands` run from the top down. `cutoff` is the lowest income in the group,
// so "top 1%" means an income at or above bands[top1].cutoff. The lowest
// band's cutoff is the median: below it, someone is in the bottom 50%.
//
// When a new year comes out, update every number for that country together
// and change `year` (and the guide page's tables and dateModified).
export const TOP_INCOME = {
  // IRS Statistics of Income, Publication 1304, Table 4.3, tax year 2023
  // (released March 2026): "Adjusted gross income floor on percentiles",
  // all individual returns excluding dependents. 153,076,443 returns.
  // https://www.irs.gov/pub/irs-soi/23in43ts.xls
  usa: {
    path: "/top-1-percent-income-usa",
    currency: "USD",
    locale: "en-US",
    symbol: "$",
    year: "2023",
    place: "the US",
    possessive: "America's",
    group: "tax returns",
    shareGroup: "of US tax returns by income",
    incomeLabel: "Your adjusted gross income (AGI)",
    placeholder: "e.g. 120,000",
    hint: "Married filing jointly? Enter your combined AGI. The IRS ranks returns, so a joint return counts once.",
    medianNoun: "the median return's AGI",
    source: "IRS Statistics of Income, tax year 2023, adjusted gross income per return.",
    bands: [
      { label: "Top 0.01%", cutoff: 16_086_174 },
      { label: "Top 0.1%", cutoff: 3_100_950 },
      { label: "Top 1%", cutoff: 675_602 },
      { label: "Top 5%", cutoff: 272_209 },
      { label: "Top 10%", cutoff: 187_608 },
      { label: "Top 25%", cutoff: 105_604 },
      { label: "Top 50%", cutoff: 53_801 },
    ],
  },

  // HMRC, Survey of Personal Incomes, Table 3.1a "Percentile points from 1
  // to 99 for total income before and after tax", tax year 2023 to 2024
  // (published 29 April 2026), before-tax column. UK income taxpayers only.
  // HMRC rounds these to 3 significant figures and doesn't publish a top
  // 0.1% point, so the ladder stops at the top 1%.
  // https://www.gov.uk/government/statistics/percentile-points-from-1-to-99-for-total-income-before-and-after-tax
  uk: {
    path: "/top-1-percent-income-uk",
    currency: "GBP",
    locale: "en-GB",
    symbol: "£",
    year: "2023 to 2024",
    place: "the UK",
    possessive: "the UK's",
    group: "taxpayers",
    shareGroup: "of UK taxpayers by income",
    incomeLabel: "Your yearly income before tax",
    placeholder: "e.g. 45,000",
    hint: "Count all taxable income: salary, bonus, self-employment, pensions, rent and investment income.",
    medianNoun: "the median taxpayer's income",
    source: "HMRC Survey of Personal Incomes, 2023 to 2024, total income before tax.",
    bands: [
      { label: "Top 1%", cutoff: 207_000 },
      { label: "Top 2%", cutoff: 145_000 },
      { label: "Top 5%", cutoff: 93_600 },
      { label: "Top 10%", cutoff: 67_400 },
      { label: "Top 25%", cutoff: 45_000 },
      { label: "Top 50%", cutoff: 29_700 },
    ],
  },

  // ATO, Taxation Statistics 2023–24, Individuals Table 16 (data.gov.au,
  // released 2026): "Percentile distribution of taxable individuals, by
  // taxable income". 13,239,911 taxable individuals. A group's cutoff is
  // the lowest taxable income in its first percentile (percentile 100 for
  // the top 1%, 99 for the top 2%, 96 for the top 5% and so on). The ATO
  // doesn't split the top percentile, so the ladder stops at the top 1%.
  // https://data.gov.au/data/dataset/taxation-statistics-2023-24/resource/abb69db8-b053-4cd2-84d1-64ac75d02cb1
  australia: {
    path: "/top-1-percent-income-australia",
    currency: "AUD",
    locale: "en-AU",
    symbol: "$",
    year: "2023–24",
    place: "Australia",
    possessive: "Australia's",
    group: "taxpayers",
    shareGroup: "of Australian taxpayers by income",
    incomeLabel: "Your yearly taxable income",
    placeholder: "e.g. 95,000",
    hint: "Taxable income is your total income minus deductions, as on your tax return. Couples are counted separately.",
    medianNoun: "the median taxpayer's taxable income",
    source: "ATO Taxation Statistics 2023–24, taxable income of taxable individuals.",
    bands: [
      { label: "Top 1%", cutoff: 429_531 },
      { label: "Top 2%", cutoff: 306_054 },
      { label: "Top 5%", cutoff: 208_281 },
      { label: "Top 10%", cutoff: 162_972 },
      { label: "Top 25%", cutoff: 110_370 },
      { label: "Top 50%", cutoff: 71_796 },
    ],
  },
};

/** The median: the lowest band's cutoff. */
export function topIncomeMedian(data) {
  return data.bands[data.bands.length - 1].cutoff;
}

/**
 * Where a yearly income sits on a country's ladder. Returns null for an
 * empty, zero, negative or non-numeric income. `label` is the highest group
 * the income reaches ("Bottom 50%" below the median); `next` is the group
 * above it with the income still needed, or null at the top.
 */
export function topIncomeBand(data, income) {
  if (!Number.isFinite(income) || income <= 0) return null;
  const i = data.bands.findIndex((b) => income >= b.cutoff);
  const label = i === -1 ? "Bottom 50%" : data.bands[i].label;
  const above = i === -1 ? data.bands[data.bands.length - 1] : data.bands[i - 1];
  return {
    label,
    top: i !== -1,
    timesMedian: income / topIncomeMedian(data),
    next: above ? { label: above.label, cutoff: above.cutoff, gap: above.cutoff - income } : null,
  };
}

// "120,000", "$120 000", "£45k" and "1.2m" all work.
export function parseIncome(raw) {
  const s = raw.trim().toLowerCase().replace(/[\s,$£€]/g, "");
  if (s === "") return null;
  const m = s.match(/^(\d+(?:\.\d+)?)(k|m)?$/);
  if (!m) return NaN;
  return Number(m[1]) * (m[2] === "k" ? 1e3 : m[2] === "m" ? 1e6 : 1);
}
