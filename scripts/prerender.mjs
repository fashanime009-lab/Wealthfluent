#!/usr/bin/env node
/**
 * Post-build prerendering for search engines and social-link crawlers.
 *
 * WHY THIS EXISTS
 * FINAIW is a client-rendered Vite/React SPA. Every page's <title>,
 * meta description, and Open Graph/Twitter tags are injected at
 * runtime by react-helmet-async (see src/components/seo/Seo.jsx) —
 * they do not exist in the raw HTML Vercel serves. Google executes
 * JavaScript, so it mostly sees the real tags anyway, but most
 * link-preview crawlers (Twitterbot, redditbot, facebookexternalhit,
 * LinkedInBot, Slackbot, Discordbot, WhatsApp) do NOT run JavaScript.
 * They only ever see the static homepage title from index.html, so
 * shared links show a blank or wrong preview card no matter which
 * page was actually shared.
 *
 * WHAT IT DOES
 * Runs after `vite build`. It serves the built `dist/` output locally,
 * visits every indexable route (scripts/lib/routes.mjs's
 * getIndexableRoutes(), minus anything public/robots.txt disallows), lets
 * React + Helmet finish
 * rendering, then overwrites dist/<route>/index.html with the fully
 * rendered HTML — real <title>/<meta>/OG tags baked in as static
 * markup other crawlers can read without executing anything.
 *
 * Real visitors are unaffected: src/main.jsx uses createRoot (a full
 * client render, not hydrateRoot), so the browser just re-renders the
 * interactive app over this static HTML on load — no hydration
 * mismatch risk. They may see this static markup flash briefly before
 * React takes over, which is a harmless side benefit (faster first
 * paint), not a regression.
 *
 * RUNTIME-ONLY CONTENT
 * The snapshot must contain only what a crawler needs, never things that
 * belong to a live visitor's session. Three layers keep it that way:
 *   1. window.__PRERENDER__ is set before any page script runs, so
 *      timed UI (cookie banner, first-visit hint) and live ad requests
 *      skip themselves instead of racing the capture — see
 *      src/utils/prerender.js. Requests to ad-network hosts are also
 *      aborted outright (isAdNetworkRequest()), so AdSense's loader and
 *      Auto Ads never get to inject anything.
 *   2. stripInjectedContent() removes what third-party code injects
 *      regardless (ad slots/iframes, ad-network scripts and their side
 *      effects).
 *   3. findRuntimeOnlyContent() (scripts/lib/runtimeOnlyContent.mjs)
 *      inspects every snapshot before it is written and fails the route
 *      — and so the build — if anything of that kind slipped through.
 * Layer 2 matters for speed, not just tidiness: AdSense's loader injects a
 * <script src=".../show_ads_impl.js"> into <head>, and a snapshot that keeps
 * it ships that as a synchronous, parser-blocking script on every page.
 *
 * HOW IT RUNS
 * Wired up as the "postbuild" script in package.json, so it fires
 * automatically every time `npm run build` runs — no separate step to
 * remember.
 *
 * WHERE IT RUNS
 * Uses puppeteer-core with the machine's own installed Chrome
 * (channel: "chrome"): your Chrome locally, and the Chrome preinstalled on
 * GitHub Actions' ubuntu runners in CI (.github/workflows/cloudflare.yml).
 */

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { findRuntimeOnlyContent, readAllowedScriptSrcs } from "./lib/runtimeOnlyContent.mjs";
import { getIndexableRoutes as getSitemapRoutes, getDisallowedPrefixes } from "./lib/routes.mjs";
import { EMBEDS } from "../src/data/embeds.js";

// Runs the locally installed Chrome (GitHub Actions' ubuntu runners have it).
async function launchBrowser() {
  return puppeteer.launch({
    headless: true,
    channel: "chrome",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;
// The real domain crawlers hit in production — www.finaiw.com is the
// domain Vercel actually serves from (finaiw.com redirects to it), so
// that's the correct fallback, not the apex domain. Snapshots are
// captured against BASE_URL (localhost), so every absolute URL baked
// into canonical/og:url/og:image/twitter:image gets rewritten to this
// before writing — otherwise every prerendered file would ship pointing
// crawlers at localhost. See rewriteSiteUrls() for why this replacement
// is scoped to only those tags, never applied to the whole document.
const SITE_URL = (process.env.VITE_SITE_URL || "https://www.finaiw.com").replace(/\/+$/, "");

// Rewrites BASE_URL -> SITE_URL only inside the specific tags meant to
// carry the real production URL: the canonical link, OG/Twitter meta
// content, and inline JSON-LD. Deliberately never touches <script src>
// — a previous version of this function did a blanket find-and-replace
// across the ENTIRE captured HTML, which also rewrote the app's own JS
// bundle <script src> tags to a hardcoded absolute origin. That origin
// didn't match the domain the page actually loads from, so every
// script became cross-origin relative to the page's real 'self' — and
// CSP correctly refused to run any of them, breaking the live site.
//
// <link rel="modulepreload"> hints for lazy-loaded route chunks are a
// separate case: React Router/Vite insert these into the DOM at
// runtime with an ABSOLUTE href (`new URL(path, import.meta.url).href`),
// unlike the static template's script tags, which stay root-relative.
// Rewriting those to SITE_URL would reintroduce the exact same
// domain-mismatch risk, so they're stripped back to root-relative
// instead — matching every other asset reference, and immune to
// www-vs-apex mismatches entirely since there's no domain baked in.
function rewriteSiteUrls(html) {
  const escapedBase = BASE_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const baseUrlPattern = new RegExp(escapedBase, "g");
  const swap = (match, prefix, url, suffix) => prefix + url.replace(baseUrlPattern, SITE_URL) + suffix;

  // Encoded form of the same swap, for BASE_URL that appears already
  // percent-encoded — e.g. a share button's href="https://wa.me/?text=...
  // http%3A%2F%2Flocalhost%3A4173..." (an absolute link embedded inside
  // another URL's query string via encodeURIComponent). The plain-text
  // regex below never matches that, since there's no literal ":" next to
  // "localhost" once it's percent-encoded.
  const encodedBase = encodeURIComponent(BASE_URL).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const encodedBaseUrlPattern = new RegExp(encodedBase, "g");
  const encodedSiteUrl = encodeURIComponent(SITE_URL);

  return html
    .replace(/(<link rel="canonical"[^>]*href=")([^"]*)(")/g, swap)
    .replace(/(<meta (?:property|name)="(?:og|twitter):[a-z:]+"[^>]*content=")([^"]*)(")/g, swap)
    .replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, swap)
    .replace(/<link rel="modulepreload"[^>]*href="([^"]*)"[^>]*>/g, (match, url) =>
      match.replace(url, url.replace(baseUrlPattern, ""))
    )
    // Ordinary in-page links (e.g. share buttons whose href embeds an
    // absolute site URL, plain or percent-encoded) — scoped to <a ...>
    // tags specifically, never <script src>, for the same CSP reason
    // documented above.
    .replace(/(<a\b[^>]*\bhref=")([^"]*)(")/g, (match, prefix, url, suffix) =>
      prefix + url.replace(baseUrlPattern, SITE_URL).replace(encodedBaseUrlPattern, encodedSiteUrl) + suffix
    );
}

// Prerendered for real HTML/OG tags and so a cold load never flashes the
// homepage (see the "/" ordering note below for why an unprerendered
// route falls back to dist/index.html's fully-baked content rather than
// a neutral shell), but deliberately kept OUT of the sitemap — each
// already carries its own <Seo noindex /> or isn't meant to be
// discovered by crawling, and this project's convention (see robots.txt
// below) is that non-indexable pages don't appear in the sitemap either.
// Prerendering and "should Google index this" are separate questions;
// this list is only about the former.
//
// /settings, /goals, /insights and /financial-profile used to be assumed
// not worth prerendering — "generic/empty content outside a logged-in
// session" — but that wasn't actually true: /insights shows substantial
// default content with no saved data, and even /goals' empty state is
// real, coherent copy, not a blank placeholder. What they actually all
// had in common was being the only pages on the whole site that showed a
// blank flash before JS finished mounting — and /goals and /insights are
// both top-level nav items, visible and clickable from literally every
// page, including to a first-time visitor who never saves any data.
//
// /journeys/home-buying is here only so it keeps working by direct URL now
// that unknown paths on Cloudflare get a real 404 instead of the SPA
// fallback; robots.txt still disallows it and it stays out of the sitemap.
const EXTRA_PRERENDER_ROUTES = [
  "/links",
  "/news",
  "/quizzes",
  "/settings",
  "/insights",
  "/financial-profile",
  "/journeys/home-buying",
  // Course pages: noindex until they replace their separate lesson pages.
  "/learn/get-in-control",
  "/learn/how-money-grows",
  "/learn/debt-and-home",
  "/learn/start-investing",
  "/learn/stay-invested",
  "/learn/protect-your-family",
  // Embeddable tools: other sites load these in an iframe. Noindex, and
  // not in the sitemap; they must exist as files or Cloudflare 404s them.
  ...EMBEDS.map((embed) => `/embed/${embed.id}`),
];

// Rendered from a path no route matches (the app's NotFoundPage, which
// is noindex) and written to dist/404.html only. Cloudflare serves it
// with status 404 for every path that isn't a real file.
const NOT_FOUND_ROUTE = "/__finaiw-not-found__";

// Shares its route list with scripts/generate-sitemap.js
// (scripts/lib/routes.mjs's getIndexableRoutes(), which includes the
// dynamic blog post routes) instead of reading a previously-generated
// sitemap.xml — the sitemap is no longer written anywhere this script
// could read it from before the build finishes, and a shared list is the
// more direct source of truth regardless.
function getIndexableRoutes() {
  const disallowed = getDisallowedPrefixes(ROOT);

  // The disallow filter only applies to the sitemap-sourced routes —
  // EXTRA_PRERENDER_ROUTES exists specifically for pages that should be
  // prerendered (so no visitor, crawler or reviewer ever sees a blank
  // flash) but must stay out of search entirely (robots.txt still blocks
  // crawling them, and they're never in the sitemap) — see above.
  const sitemapRoutes = getSitemapRoutes(ROOT)
    .map((r) => r.path)
    .filter((route) => !disallowed.some((d) => route === d || route.startsWith(d + "/")));
  const routes = [...sitemapRoutes, ...EXTRA_PRERENDER_ROUTES, NOT_FOUND_ROUTE];

  // "/" must be prerendered LAST. This script overwrites dist/index.html
  // with each route's fully-rendered output, but dist/index.html also
  // doubles as vite preview's SPA fallback for every route that doesn't
  // yet have its own dist/<route>/index.html on disk. If "/" is
  // processed first, every other route's initial HTML load starts from
  // the homepage's baked Helmet tags (title/OG/canonical) instead of
  // the neutral pre-render template, and react-helmet-async doesn't
  // remove those leftovers — it just adds its own on top, leaving the
  // wrong (homepage) tag first and the correct one appended after it.
  // Since most non-JS link-preview crawlers use the first matching tag,
  // that silently broke previews for every page except the homepage.
  const homeIndex = routes.indexOf("/");
  if (homeIndex !== -1) {
    routes.splice(homeIndex, 1);
    routes.push("/");
  }
  return routes;
}

// Keeps only the first occurrence of each singleton head tag. With "/"
// prerendered last (see getIndexableRoutes), Helmet's own tags are
// always the first of their kind in a fresh snapshot — this is a
// defensive backstop (e.g. it also cleans up the homepage's own
// harmless duplicate <title> from the static index.html template)
// rather than the primary fix.
function dedupeHeadTags(html) {
  // og:* and twitter:* each cover many distinct properties (title,
  // description, url, image, ...) that legitimately coexist — dedupe
  // per property name, not per pattern, or every property after the
  // first would be stripped outright instead of just its duplicates.
  html = dedupeByCapturedKey(html, /<meta property="(og:[a-z:]+)"[^>]*>/g);
  html = dedupeByCapturedKey(html, /<meta name="(twitter:[a-z:]+)"[^>]*>/g);

  const singletonPatterns = [
    /<title>[\s\S]*?<\/title>/g,
    /<link rel="canonical"[^>]*>/g,
    /<meta name="description"[^>]*>/g,
    /<meta name="robots"[^>]*>/g,
    /<meta name="keywords"[^>]*>/g,
  ];
  for (const pattern of singletonPatterns) {
    let seen = false;
    html = html.replace(pattern, (match) => {
      if (seen) return "";
      seen = true;
      return match;
    });
  }
  return html;
}

function dedupeByCapturedKey(html, pattern) {
  const seenKeys = new Set();
  return html.replace(pattern, (match, key) => {
    if (seenKeys.has(key)) return "";
    seenKeys.add(key);
    return match;
  });
}

// Runs INSIDE the page (via page.evaluate) right before content() is
// captured. adsbygoogle.js loads unconditionally (needed for AdSense's
// own non-JS verification crawler — see index.html), so during the
// prerender crawl it genuinely fires: our own AdSlot push(), AND —
// independently of any component we render — Google's Auto Ads feature,
// which scans the page and injects its own ad units directly into the
// DOM whenever it's enabled on the AdSense account, with no <ins> tag of
// ours involved at all. Either source bakes a live ad iframe (real
// doubleclick request URLs, this build server's own localhost origin in
// a query param, sometimes a reCAPTCHA-style verification frame) into
// the static HTML shipped to every visitor. Removing every ad element
// right before capture — regardless of which mechanism created it —
// is the only place that reliably catches both. Real visitors are
// unaffected: this only ever runs against the throwaway prerender
// snapshot, and ads load fresh in their own browser once the client
// bundle takes over.
//
// It also drops any external <script src> the source template doesn't
// declare. The AdSense loader injects its own show_ads_impl.js tag into
// <head> — with no async/defer and fetchpriority="high", so kept in a
// snapshot it becomes a synchronous, render-blocking script on every page
// (multiple seconds on a slow connection), pinned to whatever Google build
// was current at build time. adsbygoogle.js, which the template does keep,
// loads its own copy at runtime anyway. The template's scripts (gtag,
// adsbygoogle.js) are passed in and kept.
//
// And it undoes the layout side effect of responsive ads: AdSense sets
// `height: auto !important` inline on <main> and the page wrappers around
// an ad slot. The app never writes an inline !important style itself, so
// any that exist in the snapshot are the ad script's.
//
// Google's ad scripts also add five <meta http-equiv="origin-trial"> tokens
// to <head>. The site uses no origin trials, so they are pure ad-network
// residue.
function stripInjectedContent(allowedScriptSrcs) {
  document.querySelectorAll('meta[http-equiv="origin-trial"]').forEach((el) => el.remove());
  document.querySelectorAll("script[src]").forEach((el) => {
    const src = el.getAttribute("src");
    if (/^https?:\/\//.test(src) && !src.startsWith(location.origin) && !allowedScriptSrcs.includes(src)) {
      el.remove();
    }
  });
  document.querySelectorAll("[style]").forEach((el) => {
    if (el.style.getPropertyValue("height") === "auto" && el.style.getPropertyPriority("height") === "important") {
      el.style.removeProperty("height");
      if (!el.getAttribute("style").trim()) el.removeAttribute("style");
    }
  });
  document
    .querySelectorAll(
      [
        "ins.adsbygoogle",
        'iframe[id^="google_ads_iframe"]',
        'iframe[id="google_esf"]',
        'iframe[src*="doubleclick.net"]',
        'iframe[src*="googlesyndication.com"]',
        'iframe[src*="google.com/recaptcha"]',
      ].join(",")
    )
    .forEach((el) => el.remove());
}

// Hosts the AdSense loader and the ads it serves talk to. Matched as the
// hostname itself or any subdomain of it (googleads.g.doubleclick.net,
// ep1.adtrafficquality.google, tpc.googlesyndication.com, ...).
const AD_NETWORK_HOSTS = [
  "googlesyndication.com",
  "doubleclick.net",
  "googleadservices.com",
  "adtrafficquality.google",
  "adservice.google.com",
];

function isAdNetworkRequest(url) {
  let hostname;
  try {
    ({ hostname } = new URL(url));
  } catch {
    return false;
  }
  return (
    hostname.startsWith("googleads.") ||
    AD_NETWORK_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))
  );
}

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = async () => {
      try {
        const res = await fetch(url);
        if (res.ok || res.status === 404) return resolve();
      } catch {
        // Server isn't accepting connections yet — keep polling.
      }
      if (Date.now() - start > timeoutMs) {
        return reject(new Error("Preview server did not start in time"));
      }
      setTimeout(attempt, 300);
    };
    attempt();
  });
}

async function main() {
  if (!existsSync(DIST)) {
    console.error("dist/ not found — run `npm run build` first (this script expects to run as its postbuild step).");
    process.exit(1);
  }

  const routes = getIndexableRoutes();
  console.log(`Prerendering ${routes.length} routes for crawlers...`);

  // Vite's CLI run directly by node, not via `npx`: npx spawns Vite as a
  // grandchild, so server.kill() below only stopped npx on Netlify and the
  // orphaned Vite kept this process alive until the 17-minute build timeout.
  const server = spawn(
    process.execPath,
    [path.join(ROOT, "node_modules/vite/bin/vite.js"), "preview", "--port", String(PORT), "--strictPort"],
    { cwd: ROOT, stdio: "pipe" }
  );

  let serverErrorOutput = "";
  server.stderr?.on("data", (d) => {
    serverErrorOutput += d.toString();
  });

  let failures = 0;

  try {
    await waitForServer(BASE_URL);

    const allowedScriptSrcs = readAllowedScriptSrcs(readFileSync(path.join(ROOT, "index.html"), "utf-8"));
    const browser = await launchBrowser();
    const page = await browser.newPage();
    // See src/utils/prerender.js — lets timed, visitor-only UI and ad
    // requests skip themselves.
    await page.evaluateOnNewDocument(() => {
      window.__PRERENDER__ = true;
    });
    // The site picks its currency from the device timezone (see
    // src/utils/autoDetect.js). Build machines run in UTC, which maps to
    // USD, so every prerendered page was captured with rupee-sized
    // examples behind a "$" ("$10,000 monthly") or FX-converted lesson
    // figures ("$104"). Pin the snapshot to India, the site's main
    // audience, so the HTML Google and link previews read shows ₹ on any
    // build machine. Visitors still get their own currency once the page
    // loads, since detection reruns in their browser.
    await page.emulateTimezone("Asia/Kolkata");
    // Ad-network requests never leave the build machine. adsbygoogle.js
    // still loads unconditionally (index.html), and once it runs it can
    // inject an iframe at any moment — including between
    // stripInjectedContent() and page.content(), or as a frame (e.g. an
    // adtrafficquality.google one) that stripInjectedContent() has no
    // selector for. That race made a random route fail the
    // runtime-only check on roughly every other build. Blocking the
    // requests stops the ad code from running at all, so the snapshot is
    // deterministic. The <script> tag itself stays in the HTML (it comes
    // from the template, not a request), and the check still runs, so a
    // leak from any other source still fails the build.
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      if (request.isInterceptResolutionHandled()) return;
      if (isAdNetworkRequest(request.url())) request.abort("blockedbyclient");
      else request.continue();
    });

    for (const route of routes) {
      try {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle0", timeout: 15000 });
        // Helmet applies its tags synchronously on mount, but give
        // slower pages (e.g. ones fetching data before rendering
        // <Seo>) a moment before we snapshot the DOM.
        await page
          .waitForSelector('meta[property="og:title"]', { timeout: 5000 })
          .catch(() => {});
        await page.evaluate(stripInjectedContent, allowedScriptSrcs);

        const html = dedupeHeadTags(rewriteSiteUrls(await page.content()));

        // Fail the route (and the build) rather than ship a snapshot with
        // visitor-only content in it. Nothing is written for this route.
        const problems = findRuntimeOnlyContent(html, { allowedScriptSrcs });
        if (problems.length > 0) {
          throw new Error(`runtime-only content in snapshot:\n      - ${problems.join("\n      - ")}`);
        }
        if (route === NOT_FOUND_ROUTE) {
          writeFileSync(path.join(DIST, "404.html"), html, "utf-8");
          console.log(`  \u2713 404.html`);
          continue;
        }
        const outPath =
          route === "/"
            ? path.join(DIST, "index.html")
            : path.join(DIST, route.replace(/^\//, ""), "index.html");

        mkdirSync(path.dirname(outPath), { recursive: true });
        writeFileSync(outPath, html, "utf-8");
        // Cloudflare serves route.html at /route, the canonical/sitemap URL
        // (no trailing slash); /route/ 301s there via the _redirects rules
        // scripts/build-cloudflare.mjs generates from route/index.html.
        if (route !== "/") {
          writeFileSync(path.join(DIST, `${route.replace(/^\//, "")}.html`), html, "utf-8");
        }
        console.log(`  \u2713 ${route}`);
      } catch (err) {
        failures += 1;
        console.warn(`  \u2717 ${route} \u2014 ${err.message}`);
      }
    }

    await browser.close();
  } finally {
    server.kill();
    if (serverErrorOutput) console.error(serverErrorOutput);
  }

  console.log(`Prerendering complete: ${routes.length - failures}/${routes.length} routes succeeded.`);
  // Exit explicitly: any leftover handle (a browser helper process, an
  // open pipe) would otherwise keep the build running until it times out.
  process.exit(failures > 0 ? 1 : 0);
}

main();
