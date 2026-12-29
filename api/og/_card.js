// Shared OG card layout, used by scripts/generate-og-images.mjs to
// pre-render every share card at build time (cloudflare/worker.mjs serves
// them at /api/og?p=). Deliberately dependency-free: the caller imports
// satori/resvg itself. CommonJS (see ./package.json) so the script can
// require() it.
const WIDTH = 1200;
const HEIGHT = 630;

const el = (type, style, children) => ({ type, props: { style, children } });

// One entry per folder of cards in dist/og/.
const KINDS = {
  "net-worth": {
    label: "GLOBAL NET WORTH PERCENTILE",
    line: "Free global net worth percentile calculator — any currency, no signup",
    url: "finaiw.com/net-worth-percentile",
  },
  income: {
    label: "GLOBAL INCOME PERCENTILE",
    line: "Free global income percentile calculator — any currency, no signup",
    url: "finaiw.com/income-percentile",
  },
};

function buildCard(p, kind = "net-worth") {
  const { label, line, url } = KINDS[kind];
  return el(
    "div",
    {
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "64px 72px",
      background: "linear-gradient(160deg, #0e1512 0%, #04140f 100%)",
      color: "#eef1ec",
      fontFamily: "Geist",
    },
    [
      el("div", { display: "flex", alignItems: "baseline" }, [
        el("span", { fontSize: 40, fontWeight: 700, color: "#ffffff" }, "FIN"),
        el("span", { fontSize: 40, fontWeight: 700, color: "#34d399" }, "AIW"),
      ]),
      el("div", { display: "flex", flexDirection: "column" }, [
        el("span", { fontSize: 26, fontWeight: 700, color: "#34d399", letterSpacing: 1 }, label),
        el(
          "span",
          { fontSize: 108, fontWeight: 700, color: "#ffffff", lineHeight: 1.05, marginTop: 12 },
          `Top ${p}% globally`
        ),
        el(
          "span",
          { fontSize: 34, color: "rgba(238,241,236,0.75)", marginTop: 18 },
          line
        ),
      ]),
      el(
        "div",
        { display: "flex", alignItems: "center", fontSize: 28, color: "rgba(238,241,236,0.55)" },
        url
      ),
    ]
  );
}

module.exports = { WIDTH, HEIGHT, KINDS, buildCard };
