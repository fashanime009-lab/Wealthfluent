// Known pixel dimensions for blog body images, keyed by filename — used to
// set explicit width/height on every lazy-loaded image so the layout
// doesn't shift as it loads. The hero image isn't here: it's rendered
// separately from the Markdown body (see BlogPostPage.jsx) using its own
// frontmatter-driven dimensions, not lazy-loaded.
//
// When adding a new post, add its body images' real dimensions here too —
// an image missing from this table still renders fine, it just won't have
// width/height set (a minor CLS risk, not a broken page). An optional
// maxWidth caps how wide the image is displayed (it's centred).
export const BLOG_IMAGE_DIMENSIONS = {
  "monthly-investment-to-reach-1-million-by-years.webp": { width: 1200, height: 700 },
  "cost-of-starting-to-invest-late.webp": { width: 1000, height: 1500 },
  "real-value-of-1-million-after-inflation.webp": { width: 1200, height: 700 },
  "monthly-retirement-investment-by-starting-age.webp": { width: 1200, height: 700 },
  "you-invest-vs-compounding-by-starting-age.webp": { width: 1200, height: 700 },
  "cost-of-waiting-to-save-for-retirement.webp": { width: 1000, height: 1500 },
  "retirement-savings-on-track-by-age.webp": { width: 1200, height: 700 },
  "emi-vs-total-interest-by-tenure.webp": { width: 1200, height: 700 },
  "home-loan-emi-for-common-loan-amounts.webp": { width: 1000, height: 1500 },
  "janitor-vs-banker-two-lives.webp": { width: 1000, height: 1500 },
  "warren-buffett-wealth-after-65.webp": { width: 1200, height: 700 },
  "negative-news-alert-review-process.webp": { width: 1200, height: 700 },
  // Tall infographic: shown at most 520px wide and centred, so it doesn't
  // take over the article column.
  "adverse-media-evidence-ladder.webp": { width: 1000, height: 1500, maxWidth: 520 },
  "median-net-worth-by-age-2025.webp": { width: 1200, height: 700 },
  "average-vs-median-net-worth-trap.webp": { width: 1000, height: 1500, maxWidth: 520 },
  "term-insurance-needs-based-example.webp": { width: 1000, height: 1500, maxWidth: 520 },
  "term-insurance-three-methods.webp": { width: 1200, height: 700 },
  "how-to-choose-an-esg-fund-hero.webp": { width: 1200, height: 630 },
  "esg-fund-methods.webp": { width: 1200, height: 680 },
  "esg-fund-checklist.webp": { width: 1000, height: 1500, maxWidth: 520 },
  // Guide pages (content/pages/*.md) use this table too.
  "financial-checkup-by-age-scorecard.webp": { width: 1000, height: 1500, maxWidth: 520 },
  "top-1-percent-income-canada-facts.webp": { width: 1000, height: 1500, maxWidth: 520 },
  "global-wealth-pyramid.webp": { width: 1200, height: 800 },
  "median-net-worth-by-age-canada-2023.webp": { width: 1200, height: 700 },
  "canada-net-worth-home-and-pension.webp": { width: 1000, height: 1500, maxWidth: 520 },
  "median-net-worth-by-age-usa-2025.webp": { width: 1200, height: 700 },
  "median-wealth-by-age-uk-2022.webp": { width: 1200, height: 700 },
  "median-net-worth-by-age-australia-2020.webp": { width: 1200, height: 700 },
  "top-1-percent-india-thresholds.webp": { width: 1200, height: 700 },
  "top-1-percent-income-usa-groups.webp": { width: 1200, height: 840 },
  "top-1-percent-income-uk-groups.webp": { width: 1200, height: 700 },
  "top-1-percent-income-australia-hero.webp": { width: 1200, height: 630 },
  "top-1-percent-income-australia-groups.webp": { width: 1200, height: 760 },
};

export function dimensionsFor(src) {
  // Ignore a cache-busting query (e.g. "chart.webp?v=2") when looking up.
  const filename = src.split("/").pop().split("?")[0];
  return BLOG_IMAGE_DIMENSIONS[filename] ?? null;
}
