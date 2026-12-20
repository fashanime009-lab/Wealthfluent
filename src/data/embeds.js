// Tools other sites can embed with an iframe. Each one is served at
// /embed/<id> (src/pages/EmbedFramePage.jsx, no site chrome, no ads) and
// listed with its copy-paste code at /embed (src/pages/EmbedGalleryPage.jsx).
//
// The embed code always includes a plain link to `guidePath` under the
// iframe: links inside an iframe count for our page, not the host's, so
// that visible credit link is what actually sends readers and search
// engines to finaiw.
//
// `height` is the iframe's starting height in pixels: the tool's height
// with a result showing, at full width (680px). The frame also reports its
// real height, which the optional script in the embed code uses to resize
// it; without the script, narrow screens scroll inside the frame.
export const EMBEDS = [
  {
    id: "net-worth-percentile",
    title: "Global net worth percentile",
    blurb: "Where a net worth ranks among the world's adults, in any currency.",
    guidePath: "/net-worth-percentile",
    guideTitle: "Net Worth Percentile calculator",
    height: 1000,
  },
  {
    id: "net-worth-by-age-usa",
    title: "Net worth by age: US",
    blurb: "Compares a net worth with the Federal Reserve's 2025 median for each age group.",
    guidePath: "/net-worth-by-age-usa",
    guideTitle: "Net worth by age in the US",
    height: 740,
  },
  {
    id: "net-worth-by-age-uk",
    title: "Net worth by age: UK",
    blurb: "Compares household wealth with the ONS median for each age group.",
    guidePath: "/net-worth-by-age-uk",
    guideTitle: "Net worth by age in the UK",
    height: 740,
  },
  {
    id: "net-worth-by-age-canada",
    title: "Net worth by age: Canada",
    blurb: "Compares a family's net worth with Statistics Canada's 2023 median for each age group.",
    guidePath: "/net-worth-by-age-canada",
    guideTitle: "Net worth by age in Canada",
    height: 760,
  },
  {
    id: "net-worth-by-age-australia",
    title: "Net worth by age: Australia",
    blurb: "Compares a household's net worth with the ABS median for each age group.",
    guidePath: "/net-worth-by-age-australia",
    guideTitle: "Net worth by age in Australia",
    height: 740,
  },
  {
    id: "top-1-percent-india",
    title: "Am I in the top 1% in India?",
    blurb: "Places an income and net worth among India's adults, from bottom 50% to top 0.01%.",
    guidePath: "/am-i-in-the-top-1-percent-india",
    guideTitle: "Am I in the top 1% in India?",
    height: 880,
  },
  {
    id: "top-1-percent-income-canada",
    title: "Top 1% income: Canada",
    blurb: "Compares an income with Statistics Canada's top 1%, 0.1% and 0.01% cutoffs.",
    guidePath: "/top-1-percent-income-canada",
    guideTitle: "Top 1% income in Canada",
    height: 440,
  },
  {
    id: "top-1-percent-income-usa",
    title: "Top 1% income: US",
    blurb: "Places an income on the IRS's ladder, from the top 50% to the top 0.01% of tax returns.",
    guidePath: "/top-1-percent-income-usa",
    guideTitle: "Top 1% income in the US",
    height: 660,
  },
  {
    id: "top-1-percent-income-uk",
    title: "Top 1% income: UK",
    blurb: "Places an income among UK taxpayers, from the top 50% to the top 1%, with HMRC data.",
    guidePath: "/top-1-percent-income-uk",
    guideTitle: "Top 1% income in the UK",
    height: 660,
  },
  {
    id: "top-1-percent-income-australia",
    title: "Top 1% income: Australia",
    blurb: "Places a taxable income among Australian taxpayers, from the top 50% to the top 1%, with ATO data.",
    guidePath: "/top-1-percent-income-australia",
    guideTitle: "Top 1% income in Australia",
    height: 660,
  },
];

export const EMBED_ORIGIN = "https://www.finaiw.com";

export function embedById(id) {
  return EMBEDS.find((e) => e.id === id) || null;
}

// The guide page a tool appears on → its embed, for the "add this to your
// site" link under the tool.
export function embedForGuide(path) {
  return EMBEDS.find((e) => e.guidePath === path) || null;
}

/**
 * The copy-paste HTML for one embed: the iframe, the credit link, and a
 * small optional script that resizes the iframe to fit its content (it
 * only accepts height messages from finaiw.com, and only resizes the frame
 * that sent them).
 */
export function embedCode(embed, { theme = "light" } = {}) {
  const src = `${EMBED_ORIGIN}/embed/${embed.id}${theme === "dark" ? "?theme=dark" : ""}`;
  return [
    `<iframe src="${src}" title="${embed.title} (FINAIW)" width="100%" height="${embed.height}" style="border:0;max-width:680px;display:block" loading="lazy" allow="web-share; clipboard-write"></iframe>`,
    `<p style="font-size:13px;margin:6px 0 0">Tool by FINAIW: <a href="${EMBED_ORIGIN}${embed.guidePath}">${embed.guideTitle}</a></p>`,
    `<script>window.addEventListener("message",function(e){if(e.origin!=="${EMBED_ORIGIN}"||!e.data||e.data.type!=="finaiw-embed-height")return;document.querySelectorAll("iframe").forEach(function(f){if(f.contentWindow===e.source)f.style.height=e.data.height+"px"})});</script>`,
  ].join("\n");
}
