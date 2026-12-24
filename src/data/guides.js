// The Where-do-I-stand guides, used by the Tools menu and the Tools page.
// The two guides for everyone, then one row per topic with a button per
// country, so a new country is one more button rather than one more line.
export const GUIDES = [
  { to: "/how-am-i-doing-financially-for-my-age", title: "How am I doing for my age?", desc: "A 5-point check of your net worth, retirement savings, savings rate, emergency fund and debt." },
  { to: "/am-i-in-the-top-1-percent-globally", title: "Am I in the top 1% globally?", desc: "The net worth it takes to reach the world's top 50%, 10% and 1%, and where yours sits." },
];
export const COUNTRY_NAMES = { US: "the US", UK: "the UK", CA: "Canada", AU: "Australia", IN: "India" };
export const COUNTRY_GUIDES = [
  {
    topic: "Net worth by age",
    desc: "Official figures for each age group, with a quick check of where you stand.",
    links: [
      { c: "US", to: "/net-worth-by-age-usa" },
      { c: "UK", to: "/net-worth-by-age-uk" },
      { c: "CA", to: "/net-worth-by-age-canada" },
      { c: "AU", to: "/net-worth-by-age-australia" },
    ],
  },
  {
    topic: "Top 1% income",
    desc: "The income it takes to reach the top 1%, with a quick check of where yours ranks.",
    links: [
      { c: "US", to: "/top-1-percent-income-usa" },
      { c: "UK", to: "/top-1-percent-income-uk" },
      { c: "CA", to: "/top-1-percent-income-canada" },
      { c: "AU", to: "/top-1-percent-income-australia" },
      { c: "IN", to: "/am-i-in-the-top-1-percent-india", title: "Am I in the top 1% in India?" },
    ],
  },
];
// The visitor's country, as far as their currency setting says.
export const CURRENCY_COUNTRY = { USD: "US", GBP: "UK", CAD: "CA", AUD: "AU", INR: "IN" };
export const guideTitle = (topic, l) => l.title || `${topic} in ${COUNTRY_NAMES[l.c]}`;
