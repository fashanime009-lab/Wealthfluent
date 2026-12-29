// Cloudflare Worker for finaiw.com.
//
// Static files (the prerendered pages, assets, images, ads.txt) are served
// straight from Workers static assets without running this script at all;
// wrangler.jsonc's run_worker_first only sends the dynamic paths below
// here, so ordinary page views never count against the free plan's daily
// Worker request quota. Requests that match no file also come here (see
// notFound below).
//
// The api/ handlers are Vercel-style (req, res) files, wrapped by
// ./vercelAdapter.mjs, so there's one copy of each.
import contact from "../api/contact.js";
import feedback from "../api/feedback.js";
import newsletter from "../api/newsletter.js";
import news from "../api/news.js";
import netWorthShare from "../api/net-worth-share.js";
import incomeShare from "../api/income-share.js";
import { fromVercelHandler } from "./vercelAdapter.mjs";

const HANDLERS = {
  "/api/contact": fromVercelHandler(contact),
  "/api/feedback": fromVercelHandler(feedback),
  "/api/newsletter": fromVercelHandler(newsletter),
  "/api/news": fromVercelHandler(news),
  "/api/net-worth-share": fromVercelHandler(netWorthShare),
  // The URLs people actually share, kept out of /api/.
  "/net-worth-percentile/share": fromVercelHandler(netWorthShare),
  "/income-percentile/share": fromVercelHandler(incomeShare),
};

// Same rounding as api/lib/percentileShare.js's clampPercent(), so the
// image always matches the shared title, and the lookup lands on the file scripts/generate-og-images.mjs wrote for this percentage.
function ogKey(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0 || n > 100) return null;
  return String(Math.max(0.1, Math.round(n * 10) / 10));
}

// Share cards are pre-rendered at build time (the free plan's 10 ms CPU
// budget can't run satori + resvg per request); /api/og?p= stays the
// public URL so existing share links keep their preview image. Income
// cards add &type=income.
async function serveOgImage(request, env) {
  const params = new URL(request.url).searchParams;
  const key = ogKey(params.get("p"));
  if (key === null) return new Response("Missing or invalid p", { status: 400 });

  const folder = params.get("type") === "income" ? "income" : "net-worth";
  const file = await env.ASSETS.fetch(new URL(`/og/${folder}/${key}.png`, request.url));
  if (!file.ok) return new Response("Image not found", { status: 404 });

  return new Response(file.body, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, immutable, no-transform, max-age=31536000",
    },
  });
}

// _headers marks workers.dev hosts noindex for static assets, but its rules
// don't apply to responses the Worker builds, so do the same here.
function withNoindexOnWorkersDev(request, response) {
  if (!new URL(request.url).hostname.endsWith(".workers.dev")) return response;
  const marked = new Response(response.body, response);
  marked.headers.set("X-Robots-Tag", "noindex");
  return marked;
}

export default {
  async fetch(request, env) {
    return withNoindexOnWorkersDev(request, await route(request, env));
  },
};

async function route(request, env) {
  const { pathname } = new URL(request.url);

  if (pathname === "/api/og") return serveOgImage(request, env);

  const handler = HANDLERS[pathname];
  if (handler) {
    return handler(request, { ip: request.headers.get("CF-Connecting-IP") || "unknown" });
  }

  const response = await env.ASSETS.fetch(request);
  return response.status === 404 ? notFound(request, env) : response;
}

// No file matched: the app's "Page not found" page with a real 404 status,
// never cached. A missing /assets/ file most often means a deploy is still
// spreading, so the browser must ask again next time rather than keep the
// 404 for a year under the /assets/* "immutable" rule.
async function notFound(request, env) {
  const page = await env.ASSETS.fetch(new URL("/404", request.url));
  const headers = new Headers(page.ok ? page.headers : { "Content-Type": "text/plain; charset=utf-8" });
  headers.set("Cache-Control", "no-store");
  return new Response(page.ok ? page.body : "Not found", { status: 404, headers });
}
