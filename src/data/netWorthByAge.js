// Median net worth by age, per country, from each country's official wealth
// survey. Used by the "net worth by age" guide pages and their check tool.
//
// When a new survey is published, update the figures and `surveyYear`
// together, and the guide page's tables with them.

export const NET_WORTH_BY_AGE = {
  // Statistics Canada, Survey of Financial Security 2023, The Daily,
  // 29 October 2024, Table 1 (constant 2023 dollars).
  // https://www150.statcan.gc.ca/n1/daily-quotidien/241029/t001a-eng.htm
  canada: {
    slug: "canada",
    path: "/net-worth-by-age-canada",
    flag: "Canada",
    country: "Canada",
    people: "Canadian family",
    unit: "family",
    earner: "main income earner",
    ageIntro: "whose main income earner is",
    currency: "CAD",
    locale: "en-CA",
    surveyYear: "2023",
    source: "Statistics Canada's Survey of Financial Security 2023",
    all: 519_700,
    allLabel: "All Canadian families",
    groups: [
      { id: "under-35", label: "Under 35", median: 159_100 },
      { id: "35-44", label: "35–44", median: 409_300 },
      { id: "45-54", label: "45–54", median: 675_800 },
      { id: "55-64", label: "55–64", median: 873_400 },
      { id: "65-plus", label: "65+", median: 738_900 },
    ],
  },

  // Federal Reserve, "Changes in U.S. Family Finances from 2022 to 2025:
  // Evidence from the Survey of Consumer Finances" (October 2026), median
  // family net worth by age of reference person, 2025 dollars.
  // https://www.federalreserve.gov/publications/files/scf26.pdf
  usa: {
    slug: "usa",
    path: "/net-worth-by-age-usa",
    flag: "USA",
    country: "the US",
    people: "American family",
    unit: "family",
    earner: "head of the family",
    ageIntro: "headed by someone",
    currency: "USD",
    locale: "en-US",
    surveyYear: "2025",
    source: "the Federal Reserve's Survey of Consumer Finances 2025",
    all: 215_900,
    allLabel: "All US families",
    groups: [
      { id: "under-35", label: "Under 35", median: 33_000 },
      { id: "35-44", label: "35–44", median: 155_600 },
      { id: "45-54", label: "45–54", median: 253_700 },
      { id: "55-64", label: "55–64", median: 411_900 },
      { id: "65-74", label: "65–74", median: 431_300 },
      { id: "75-plus", label: "75+", median: 504_900 },
    ],
  },

  // Office for National Statistics, Wealth and Assets Survey, April 2020 to
  // March 2022: "Mean, median, aggregate, and percentage of wealth by wealth
  // component and age of household reference person (HRP)", ad hoc 2813,
  // published 16 May 2025, Table 1 (total wealth, rounded to £100).
  uk: {
    slug: "uk",
    path: "/net-worth-by-age-uk",
    flag: "UK",
    country: "Great Britain",
    people: "British household",
    unit: "household",
    earner: "head of the household",
    ageIntro: "headed by someone",
    currency: "GBP",
    locale: "en-GB",
    surveyYear: "2020–22",
    source: "the ONS Wealth and Assets Survey, April 2020 to March 2022",
    all: 293_700,
    allLabel: "All households in Great Britain",
    groups: [
      { id: "16-24", label: "16–24", median: 15_200 },
      { id: "25-34", label: "25–34", median: 109_800 },
      { id: "35-44", label: "35–44", median: 209_600 },
      { id: "45-54", label: "45–54", median: 301_900 },
      { id: "55-64", label: "55–64", median: 496_500 },
      { id: "65-74", label: "65–74", median: 502_500 },
      { id: "75-plus", label: "75+", median: 373_100 },
    ],
  },

  // Australian Bureau of Statistics, Household Income and Wealth, Australia,
  // 2019-20 (released 28 April 2022), data cube 10 "Age of reference
  // person", Table 10.2, median net worth ($'000, 2019-20 dollars). The
  // latest ABS survey with wealth.
  // https://www.abs.gov.au/statistics/economy/finance/household-income-and-wealth-australia/2019-20
  australia: {
    slug: "australia",
    path: "/net-worth-by-age-australia",
    flag: "Australia",
    country: "Australia",
    people: "Australian household",
    unit: "household",
    earner: "head of the household",
    ageIntro: "headed by someone",
    currency: "AUD",
    locale: "en-AU",
    surveyYear: "2019–20",
    source: "the ABS Survey of Income and Housing 2019–20",
    all: 579_200,
    allLabel: "All Australian households",
    groups: [
      { id: "15-24", label: "15–24", median: 34_600 },
      { id: "25-34", label: "25–34", median: 175_700 },
      { id: "35-44", label: "35–44", median: 401_000 },
      { id: "45-54", label: "45–54", median: 799_600 },
      { id: "55-64", label: "55–64", median: 999_900 },
      { id: "65-74", label: "65–74", median: 926_700 },
      { id: "75-plus", label: "75+", median: 725_100 },
    ],
  },
};

/**
 * How a net worth compares with the median for an age group in one
 * country's data. Returns null for an unknown group or a non-numeric net
 * worth. Only medians are used, so no percentile is given. A negative net
 * worth has no meaningful ratio, so `times` is null then.
 */
export function compareWithMedian(data, groupId, netWorth) {
  const group = data.groups.find((g) => g.id === groupId);
  if (!group || !Number.isFinite(netWorth)) return null;
  const diff = netWorth - group.median;
  return {
    group,
    position: diff === 0 ? "at" : diff > 0 ? "above" : "below",
    difference: Math.abs(diff),
    times: netWorth < 0 ? null : netWorth / group.median,
  };
}

// "under 35", "65 or older", "aged 35–44"
export function ageWords(label) {
  if (/^under/i.test(label)) return label.toLowerCase();
  if (label.endsWith("+")) return `${label.slice(0, -1)} or older`;
  return `aged ${label}`;
}

/** The survey for a currency's country, or null if we don't have one. */
export const surveyFor = (currency) => Object.values(NET_WORTH_BY_AGE).find((d) => d.currency === currency) ?? null;

/** The age group a person of `age` falls in. Groups are youngest first. */
export const groupOf = (data, age) => data.groups.find((g) => age <= (/^under/i.test(g.label) ? Number(g.label.match(/\d+/)[0]) - 1 : g.label.endsWith("+") ? Infinity : Number(g.label.match(/\d+$/)[0])));
