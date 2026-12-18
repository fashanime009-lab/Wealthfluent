// Tells Bing (and the other IndexNow engines: Yandex, Seznam, Naver…)
// which pages a production deploy added or changed, so they recrawl them
// within hours instead of waiting for their next sitemap read.
//
//   node scripts/indexnow.mjs diff    before deploy: compares the built
//                                     dist/sitemap.xml with the live one and
//                                     writes the new or changed URLs to
//                                     .indexnow-urls.txt
//   node scripts/indexnow.mjs submit  after deploy: sends that list
//
// "Changed" means a new URL, or a <lastmod> later than the live one
// (lastmod comes from git, see scripts/lib/lastmod.mjs). A lastmod that
// moves back, e.g. after fixing how dates are worked out, isn't new
// content, so it isn't submitted. The key is public by design: IndexNow
// checks it against public/74a03053cac53c55e829f2b29d85c0f8.txt to prove we own the site.
// Never fails the deploy; problems are reported as workflow warnings.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const HOST = "www.finaiw.com";
const KEY = "74a03053cac53c55e829f2b29d85c0f8";
const LIST = ".indexnow-urls.txt";

function parse(xml) {
  const map = new Map();
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = m[1].match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim();
    const lastmod = m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? "";
    if (loc) map.set(loc, lastmod);
  }
  return map;
}

const warn = (msg) => console.log(`::warning::IndexNow: ${msg}`);

async function diff() {
  const built = parse(readFileSync("dist/sitemap.xml", "utf8"));
  let live = new Map();
  try {
    const res = await fetch(`https://${HOST}/sitemap.xml`, { cache: "no-store" });
    if (res.ok) live = parse(await res.text());
    else warn(`live sitemap returned ${res.status}; submitting nothing`);
    if (!res.ok) return writeFileSync(LIST, "");
  } catch (e) {
    warn(`couldn't fetch live sitemap (${e.message}); submitting nothing`);
    return writeFileSync(LIST, "");
  }
  // YYYY-MM-DD dates compare correctly as strings. A page with no lastmod
  // on either side counts as changed only if it's new.
  const changed = [...built]
    .filter(([url, mod]) => !live.has(url) || (mod && mod > live.get(url)))
    .map(([url]) => url);
  writeFileSync(LIST, changed.join("\n"));
  console.log(`IndexNow: ${changed.length} new or changed page(s)`);
  for (const u of changed) console.log("  " + u);
}

async function submit() {
  const urls = existsSync(LIST) ? readFileSync(LIST, "utf8").split("\n").filter(Boolean) : [];
  if (!urls.length) return console.log("IndexNow: nothing to submit");
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: `https://${HOST}/${KEY}.txt`,
        urlList: urls.slice(0, 10000),
      }),
    });
    if (res.status === 200 || res.status === 202) console.log(`IndexNow: submitted ${urls.length} URL(s), status ${res.status}`);
    else warn(`submit returned ${res.status} ${await res.text()}`);
  } catch (e) {
    warn(`submit failed (${e.message})`);
  }
}

const mode = process.argv[2];
if (mode === "diff") await diff();
else if (mode === "submit") await submit();
else console.error("usage: node scripts/indexnow.mjs diff|submit");
