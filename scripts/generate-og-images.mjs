// Pre-renders every share card for the two world rank pages (net worth and
// income) for the Cloudflare build.
//
// On Cloudflare's free plan a Worker gets 10 ms of CPU per request, far
// too little to run satori + resvg on demand the way the old Vercel/Netlify
// function did. A card only varies by its page and one number, which
// cloudflare/worker.mjs's ogKey() rounds to one decimal in (0, 100], so
// every possible card is known ahead of time: 0.0 through 100.0 in 0.1
// steps. cloudflare/worker.mjs maps /api/og?p=... onto these files, so
// share URLs already out in the wild keep working unchanged.
//
// Rendering is slow (~0.7 s a card on one core), so cards go to .cache/og/
// rather than dist/ (Vite empties dist/ on every build), split across
// worker threads, and skipped when they already exist. CI caches .cache/og
// keyed on everything that changes how a card looks, so ordinary builds
// render nothing; scripts/build-cloudflare.mjs copies them into dist/.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OG_CACHE_DIR = path.join(ROOT, ".cache", "og");
const { WIDTH, HEIGHT, KINDS, buildCard } = createRequire(import.meta.url)("../api/og/_card.js");
const PER_KIND = 1001; // 0.0 ... 100.0
const CARDS = Object.keys(KINDS).flatMap((kind) => Array.from({ length: PER_KIND }, (_, tenths) => ({ kind, tenths })));
const TOTAL = CARDS.length;

// Must name files exactly the way the Worker looks them up: the same
// rounding ogKey() applies, rendered with String() (so "12.5",
// "3", "100", never "3.0").
const fileFor = ({ kind, tenths }) => path.join(OG_CACHE_DIR, kind, `${String(Math.round(tenths) / 10)}.png`);

async function renderSome(list) {
  const { default: satori } = await import("satori");
  const { Resvg } = await import("@resvg/resvg-js");
  const fontData = readFileSync(path.join(ROOT, "api/og/Geist-Regular.ttf"));

  for (const card of list) {
    const svg = await satori(buildCard(card.tenths / 10, card.kind), {
      width: WIDTH,
      height: HEIGHT,
      fonts: [{ name: "Geist", data: fontData, weight: 700, style: "normal" }],
    });
    writeFileSync(fileFor(card), new Resvg(svg, { fitTo: { mode: "width", value: WIDTH } }).render().asPng());
  }
}

if (isMainThread) {
  for (const kind of Object.keys(KINDS)) mkdirSync(path.join(OG_CACHE_DIR, kind), { recursive: true });
  const missing = CARDS.filter((card) => !existsSync(fileFor(card)));

  if (missing.length === 0) {
    console.log(`✅ Share cards: all ${TOTAL} already in .cache/og (nothing to render)`);
  } else {
    const started = Date.now();
    const threads = Math.min(missing.length, Math.max(1, os.availableParallelism()));
    const chunks = Array.from({ length: threads }, (_, t) => missing.filter((_, i) => i % threads === t));
    await Promise.all(
      chunks.map(
        (list) =>
          new Promise((resolve, reject) => {
            const worker = new Worker(fileURLToPath(import.meta.url), { workerData: list });
            worker.once("message", resolve);
            worker.once("error", reject);
            worker.once("exit", (code) => code !== 0 && reject(new Error(`share card worker exited with ${code}`)));
          })
      )
    );
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    console.log(`✅ Share cards: rendered ${missing.length} of ${TOTAL} on ${threads} threads in ${seconds}s`);
  }
} else {
  await renderSome(workerData);
  parentPort.postMessage("done");
}
