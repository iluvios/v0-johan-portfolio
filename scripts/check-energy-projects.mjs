// Run against a local build with node scripts/check-energy-projects.mjs 3000
// or pass --live to verify both public domains after publishing.
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";

const live = process.argv[2] === "--live";
const local = "http://127.0.0.1:" + Number(process.argv[2] || 3000);
const origins = { asjohan: "https://asjohan.com", energymedia: "https://energymedia.com.co" };
const sorted = (ids) => [...ids].sort((a, b) => a - b);

async function get(site, path, language = "en") {
  const url = live ? origins[site] + path : local + path + "?site=" + site;
  const response = await fetch(url, {
    headers: { "Accept-Language": language },
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(response.status, 200, url + " returned " + response.status);
  return response.text();
}

const personal = JSON.parse(await get("asjohan", "/api/projects"));
const energy = JSON.parse(await get("energymedia", "/api/projects"));
const expected = sorted(energy.map((p) => p.id));
assert.ok(expected.length, "Empty Energy Media catalog");
for (const p of personal) {
  if (p.show_on_energymedia !== false) assert.ok(expected.includes(p.id), p.title);
}
const sitemap = await get("energymedia", "/sitemap.xml");
const entries = [...sitemap.matchAll(/<loc>https:\/\/energymedia\.com\.co\/projects\/(\d+)<\/loc>/g)];
assert.deepEqual(sorted(entries.map((m) => Number(m[1]))), expected, "Energy Media sitemap");

for (const language of ["en", "es"]) {
  const index = await get("energymedia", "/projects", language);
  const cards = [...index.matchAll(/href="\/projects\/(\d+)"/g)];
  assert.deepEqual(sorted(cards.map((m) => Number(m[1]))), expected, language + " gallery");
  for (const id of expected) {
    if (live) await wait(600);
    const path = "/projects/" + id;
    const html = await get("energymedia", path, language);
    assert.ok(html.includes('lang="' + language + '" data-site="energymedia"'), path);
    assert.ok(html.includes('rel="canonical" href="' + origins.energymedia + path + '"'), path);
    assert.doesNotMatch(html, /name="robots" content="[^"]*noindex|NEXT_REDIRECT/, path);
    assert.match(html, /<article\b[^>]*class="em-case-page[^"]*"[^>]*>.*?<h1\b[^>]*>[^<]+<\/h1>/s, path);
  }
  console.log(language, expected.length, "unique Energy cards, detail pages and sitemap entries verified.");
}
