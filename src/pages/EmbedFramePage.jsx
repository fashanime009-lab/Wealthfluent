import { useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import Seo, { SITE_URL } from "@/components/seo/Seo";
import { embedById } from "@/data/embeds";
import { NET_WORTH_BY_AGE } from "@/data/netWorthByAge";
import NetWorthByAgeCheck from "@/components/calculators/NetWorthByAgeCheck";
import IndiaTopOnePercentCheck from "@/components/calculators/IndiaTopOnePercentCheck";
import CanadaTopIncomeCheck from "@/components/calculators/CanadaTopIncomeCheck";
import TopIncomeCheck from "@/components/calculators/TopIncomeCheck";
import { TOP_INCOME } from "@/data/topIncomeByCountry";
import NetWorthPercentileCalculator from "@/components/calculators/NetWorthPercentileCalculator";

const TOOLS = {
  "net-worth-percentile": () => <NetWorthPercentileCalculator compact />,
  "net-worth-by-age-usa": () => <NetWorthByAgeCheck data={NET_WORTH_BY_AGE.usa} />,
  "net-worth-by-age-uk": () => <NetWorthByAgeCheck data={NET_WORTH_BY_AGE.uk} />,
  "net-worth-by-age-canada": () => <NetWorthByAgeCheck data={NET_WORTH_BY_AGE.canada} />,
  "net-worth-by-age-australia": () => <NetWorthByAgeCheck data={NET_WORTH_BY_AGE.australia} />,
  "top-1-percent-india": () => <IndiaTopOnePercentCheck />,
  "top-1-percent-income-canada": () => <CanadaTopIncomeCheck />,
  "top-1-percent-income-usa": () => <TopIncomeCheck data={TOP_INCOME.usa} />,
  "top-1-percent-income-uk": () => <TopIncomeCheck data={TOP_INCOME.uk} />,
  "top-1-percent-income-australia": () => <TopIncomeCheck data={TOP_INCOME.australia} />,
};

// Visits from embeds show up in Analytics as utm_source=embed.
function withUtm(url, id) {
  const u = new URL(url, SITE_URL);
  if (u.origin === new URL(SITE_URL).origin) {
    u.searchParams.set("utm_source", "embed");
    u.searchParams.set("utm_medium", "widget");
    u.searchParams.set("utm_campaign", id);
  }
  return u.toString();
}

/**
 * One tool, alone, for other sites to show in an iframe (/embed/:id).
 * Rendered outside Layout: no navbar, footer, cookie banner or ads, and
 * scripts/build-cloudflare.mjs strips the Analytics and AdSense tags from
 * these pages' HTML. Links open finaiw in a new tab instead of navigating
 * inside the frame, and the page posts its height to the host page so the
 * optional resize script in the embed code can fit the iframe to it.
 */
export default function EmbedFramePage() {
  const { id } = useParams();
  const embed = embedById(id);
  const Tool = embed ? TOOLS[embed.id] : null;
  const rootRef = useRef(null);

  // Transparent background so the tool sits on the host page's colour.
  useEffect(() => {
    document.documentElement.classList.add("finaiw-embed");
    return () => document.documentElement.classList.remove("finaiw-embed");
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || window.parent === window) return;
    let last = 0;
    const post = () => {
      const height = Math.ceil(el.getBoundingClientRect().height);
      if (height === last) return;
      last = height;
      window.parent.postMessage({ type: "finaiw-embed-height", id, height }, "*");
    };
    post();
    const observer = new ResizeObserver(post);
    observer.observe(el);
    return () => observer.disconnect();
  }, [id]);

  // Any link in the tool opens on finaiw.com in a new tab, never inside
  // the frame. Download links (the share card) are left alone.
  const onClickCapture = (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.hasAttribute("download")) return;
    const href = a.getAttribute("href");
    if (!href || href.startsWith("#") || /^(javascript|blob|data|mailto):/i.test(href)) return;
    e.preventDefault();
    window.open(withUtm(href, id), "_blank", "noopener");
  };

  return (
    <div ref={rootRef} onClickCapture={onClickCapture} className="mx-auto max-w-[680px] p-1">
      <Seo
        title={embed ? `${embed.title} (embed)` : "Embed not found"}
        description={embed ? embed.blurb : "This embed doesn't exist."}
        path={`/embed/${id}`}
        noindex
      />
      {Tool ? (
        <>
          <Tool />
          <p className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-[#111814]/60 dark:text-[#eef1ec]/55">
            <a href={embed.guidePath} className="font-semibold text-[#047857] hover:underline dark:text-[#34d399]">
              Full guide on FINAIW ↗
            </a>
            <a href="/embed" className="hover:underline">
              Add this tool to your site
            </a>
          </p>
        </>
      ) : (
        <p className="p-4 text-[14px] text-[#111814]/70 dark:text-[#eef1ec]/70">
          This tool isn&apos;t available.{" "}
          <a href="/embed" className="font-semibold text-[#047857] underline dark:text-[#34d399]">
            See the tools you can embed
          </a>
          .
        </p>
      )}
    </div>
  );
}
