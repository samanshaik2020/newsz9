// Run after `npm run build`. Requests use a mock database; no live data is changed.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

process.env.NEXT_PUBLIC_SUPABASE_URL = "https://freshness-check.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "freshness-check-key";
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;

const oldDate = "2020-01-01T00:00:00Z";
const recentDate = new Date(Date.now() - 60_000).toISOString();
const story = (id, published_at) => ({
  id, slug: `story-${id}`, title: `స్థానిక ప్రజలకు ఉపయోగపడే తాజా వార్తా వివరాలు ${id}`, summary: "తాజా వివరాలు",
  content: "<p>ప్రజలకు ఉపయోగపడే తాజా వార్తా వివరాలు</p>",
  language: "te", status: "published", published_at, created_at: published_at,
  updated_at: published_at, cover_image: null, views: 0,
});
let rows = [story("old", oldDate)];
let requests = 0;
let unavailable = false;

globalThis.fetch = async (resource, options = {}) => {
  const url = new URL(typeof resource === "string" ? resource : resource.url);
  assert.equal(url.pathname, "/rest/v1/articles");
  assert.equal(options.method ?? "GET", "GET", "Freshness checks must never write stories");
  assert.equal(url.searchParams.get("status"), "eq.published");
  assert.equal(url.searchParams.get("language"), "eq.te");
  assert.equal(url.searchParams.get("order"), "published_at.desc,id.asc");
  const cutoff = Date.parse(url.searchParams.get("published_at").replace(/^lte\./, ""));
  assert.ok(Number.isFinite(cutoff) && cutoff <= Date.now());
  requests++;
  if (unavailable) return Response.json({ code: "42501", message: "private database diagnostic" }, { status: 403 });
  return Response.json(rows.filter((a) => a.status === "published" && a.language === "te" && Date.parse(a.published_at) <= cutoff)
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at) || a.id.localeCompare(b.id)));
};

const require = createRequire(import.meta.url);
const { GET } = require("../.next/server/app/api/articles/route.js").routeModule.userland;
const request = () => new Request("http://localhost/api/articles?limit=12");
let response = await GET(request());
assert.equal(response.status, 200);
assert.deepEqual((await response.json()).articles.map((a) => a.id), ["old"]);

// A different server or CMS publishes after this instance has warmed its caches.
rows.push(story("new", recentDate), { ...story("draft", oldDate), status: "draft" },
  { ...story("english", oldDate), language: "en" }, story("scheduled", "2099-01-01T00:00:00Z"));
response = await GET(request());
assert.equal(response.status, 200);
let articles = (await response.json()).articles;
assert.deepEqual(articles.map((a) => a.id), ["new", "old"], "A new publication must appear on the very next request without local cache invalidation");
assert.equal(articles[0].published_at, recentDate);
assert.equal(response.headers.get("cache-control"), "no-store");
assert.equal(requests, 2, "Each latest-list request must read the database");
console.log("PASS new publications appear immediately, newest first; drafts, other languages and future posts stay private");

rows[0] = { ...rows[0], title: "సవరించిన స్థానిక వార్త", updated_at: recentDate };
rows.find((a) => a.id === "new").status = "archived";
response = await GET(request());
articles = (await response.json()).articles;
assert.equal(articles.length, 1);
assert.equal(articles[0].title, "సవరించిన స్థానిక వార్త");
assert.equal(articles[0].published_at, oldDate, "Refreshing must not rewrite the publication date");
console.log("PASS edits and withdrawals appear on the next request while original publication dates are preserved");

unavailable = true;
response = await GET(request());
assert.equal(response.status, 503, "An unavailable database must not look like a successful empty news feed");
assert.equal(response.headers.get("cache-control"), "no-store");
assert.ok(!(await response.text()).includes("private database diagnostic"));
unavailable = false;
rows = [];
response = await GET(request());
assert.equal(response.status, 200);
assert.deepEqual((await response.json()).articles, []);
assert.equal((await GET(new Request("http://localhost/api/articles?limit=0"))).status, 400);
console.log("PASS outages return a non-cacheable 503; valid empty feeds and pagination validation still work");

const { GET: getNewsSitemap } = require("../.next/server/app/news-sitemap.xml/route.js").routeModule.userland;
const newsRows = [
  { ...story("recent", recentDate), title: "తాజా వార్తా వివరాలు & అభిప్రాయాలు" },
  { ...story("reviewed-health", recentDate), title: "వైద్య సమీక్ష పూర్తయిన కథనం", categories: { slug: "health" }, editorial_reviewed: true, reviewers: { credentials: "MD" }, sources: [{ title: "Source", url: "https://example.com" }] },
  { ...story("unreviewed-health", recentDate), title: "వైద్య సమీక్ష పెండింగులో ఉన్న కథనం", categories: { slug: "health" }, editorial_reviewed: true, sources: [{ title: "Source", url: "https://example.com" }] },
  { ...story("sponsored", recentDate), title: "ప్రాయోజిత కథనం", content_kind: "sponsored" },
  { ...story("nonpublic-copy", recentDate), title: "ఆంగ్లంలో ఉన్న కథనం", content: "English-only copy" },
  { ...story("draft", recentDate), title: "ఇంకా ప్రచురించని వార్త", status: "draft" },
  { ...story("old", oldDate), title: "గతంలోని వార్తా వివరాలు" },
  { ...story("future", "2099-01-01T00:00:00Z"), title: "భవిష్యత్తులో ప్రచురించే వార్త" },
];
let hasRecentStories = true;
globalThis.fetch = async (resource) => {
  const url = new URL(typeof resource === "string" ? resource : resource.url);
  assert.equal(url.pathname, "/rest/v1/articles");
  assert.equal(url.searchParams.get("language"), "eq.te");
  assert.equal(url.searchParams.get("status"), "eq.published");
  const [end, start] = url.searchParams.getAll("published_at").map((filter) => Date.parse(filter.slice(4)));
  if (!hasRecentStories) return Response.json(Number.isFinite(start) ? [] : [newsRows.find((story) => story.id === "old")]);
  assert.equal(Math.round((end - start) / 3_600_000), 48);
  return Response.json(newsRows.filter((article) => article.status === "published" && Date.parse(article.published_at) >= start && Date.parse(article.published_at) <= end));
};
response = await getNewsSitemap();
assert.equal(response.status, 200);
assert.match(response.headers.get("content-type"), /application\/xml/);
const newsXml = await response.text();
assert.ok(newsXml.includes(`<news:publication_date>${recentDate}</news:publication_date>`));
assert.ok(newsXml.includes("తాజా వార్తా వివరాలు &amp; అభిప్రాయాలు"));
assert.deepEqual([...newsXml.matchAll(/<loc>[^<]+\/article\/story-([^<]+)<\/loc>/g)].map((match) => match[1]), ["recent", "reviewed-health"]);
console.log("PASS news sitemap includes recent indexable stories, preserves publication dates and escapes XML");
hasRecentStories = false;
response = await getNewsSitemap();
const quietNewsXml = await response.text();
assert.match(quietNewsXml, /<url><loc>[^<]+\/article\/story-old<\/loc><\/url>/);
assert.ok(!quietNewsXml.includes("<news:news>"));
console.log("PASS the news sitemap has a regular URL without fresh news metadata between publications");
