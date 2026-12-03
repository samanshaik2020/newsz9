import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
const origin = process.env.SMOKE_ORIGIN ?? "http://127.0.0.1:3100";
const canonicalOrigin = process.env.SMOKE_CANONICAL_ORIGIN ?? "https://www.newsz9.com";
const trust = ["about-us", "contact-us", "privacy-policy", "terms-and-conditions", "disclaimer", "editorial-policy", "corrections-policy", "grievance"];
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
let leadSlug;
for (const path of ["/", ...trust.map((p) => "/" + p), "/latest", "/search?q=" + encodeURIComponent("నెల్లూరు")]) {
  const response = await fetch(origin + path);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  const english = trust.includes(path.slice(1));
  assert.match(html, new RegExp(`<html[^>]*lang="${english ? "en" : "te"}"`), path);
  const footer = [...html.matchAll(/<footer\b[\s\S]*?<\/footer>/g)].at(-1)?.[0] ?? "";
  assert.ok(footer, `${path}: missing site footer`);
  assert.ok(!/mailto:|tel:|<address\b/i.test(footer), `${path}: footer must not include direct contact details`);
  assert.ok(footer.includes('/branding/newsz9-wordmark.jpeg'), `${path}: original NEWSZ9 logo missing`);
  if (english) {
    const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? "";
    assert.match(main, /class="essential-page[^\"]*" lang="en"/, `${path}: English content language missing`);
    assert.ok(!/[\u0C00-\u0C7F]/.test(main.replace(/<[^>]*>/g, "")), `${path}: essential page contains untranslated Telugu text`);
    assert.match(html, /property="og:locale" content="en_IN"/, `${path}: English sharing locale missing`);
  }
  for (const link of trust) assert.ok(html.includes(`href="/${link}"`), `${path}: missing footer ${link}`);
  assert.ok(!html.includes("pagead2.googlesyndication.com/pagead/js"), path);
  if (path === "/") {
    // The homepage can stream its cards after the shared shell closes <main>.
    const cards = [...html.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((m) => m[0].match(/href="\/article\/([^\"]+)"/)?.[1]).filter(Boolean);
    assert.ok(cards.length > 0, "homepage should contain real articles");
    assert.equal(new Set(cards).size, cards.length, "homepage must not repeat article cards");
    [leadSlug] = cards;
    assert.equal([...html.matchAll(/<h1[\s>]/g)].length, 1);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(new URL(canonical).href, `${canonicalOrigin}/`);
    const graph = jsonLd(html).flatMap((item) => item["@graph"] ?? [item]);
    const publisher = graph.find((item) => item["@type"] === "Organization");
    assert.equal(publisher.logo.url, `${canonicalOrigin}/branding/newsz9-publisher.png`);
    assert.equal(graph.find((item) => item["@type"] === "WebSite").publisher["@id"], publisher["@id"]);
  }
  console.log("PASS", path);
}
for (const [old, target] of [["about", "about-us"], ["contact", "contact-us"], ["privacy", "privacy-policy"]]) {
  const r = await fetch(`${origin}/${old}`, { redirect: "manual" });
  assert.equal(r.status, 308); assert.ok(r.headers.get("location")?.endsWith("/" + target));
}
for (const path of ["/robots.txt", "/sitemap.xml", "/news-sitemap.xml", "/feed.xml", "/ads.txt", "/branding/newsz9-publisher.png"]) {
  const r = await fetch(origin + path); assert.equal(r.status, 200, path); console.log("PASS", path);
  if (path === "/robots.txt") {
    const body = await r.text();
    for (const sitemap of ["sitemap.xml", "news-sitemap.xml"]) assert.ok(body.includes(`Sitemap: ${canonicalOrigin}/${sitemap}`));
  }
  if (path.endsWith("sitemap.xml")) {
    const urls = [...(await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    assert.ok(urls.every((url) => new URL(url).origin === canonicalOrigin));
    if (path === "/sitemap.xml") assert.ok(urls.includes(`${canonicalOrigin}/`));
  }
}
const lead = await fetch(`${origin}/article/${leadSlug}`);
assert.equal(lead.status, 200);
const leadHtml = await lead.text();
assert.equal([...leadHtml.matchAll(/<h1[\s>]/g)].length, 1);
const leadData = jsonLd(leadHtml);
const article = leadData.find((item) => item["@type"] === "NewsArticle");
assert.equal(article.url, `${canonicalOrigin}/article/${leadSlug}`);
assert.equal(article.inLanguage, "te");
assert.ok(leadHtml.includes(`name="author" content="${article.author.name}"`));
assert.equal(leadData.find((item) => item["@type"] === "BreadcrumbList").itemListElement.at(-1).item, article.url);
console.log("PASS article schema, byline metadata and breadcrumbs");
assert.equal((await fetch(origin + "/api/articles?limit=-1")).status, 400);
const health = await fetch(origin + "/article/hba1c-10-6-management-guidelines-diabetes-care-telugu");
assert.equal(health.status, 200);
const healthHtml = await health.text();
assert.match(healthHtml, /name="robots" content="noindex, follow"/);
assert.ok(!healthHtml.includes("Dashboard Setting Recommendations"));
const publicResult = await (await fetch(origin + "/api/articles?lang=en&limit=5")).json();
assert.ok(publicResult.articles.every((a) => a.language === "te"));
assert.equal((await fetch(origin + "/api/admin/articles", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })).status, 401);
if (process.env.ADMIN_PASSWORD) {
  const secret = process.env.ADMIN_SESSION_SECRET ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  const cookie = createHmac("sha256", secret).update(process.env.ADMIN_PASSWORD).digest("hex");
  const headers = { "Content-Type": "application/json", Cookie: `newsz9_admin=${cookie}` };
  const rejected = await fetch(origin + "/api/admin/articles", { method: "POST", headers, body: JSON.stringify({ title: "తెలుగు వార్త", slug: "validation-only", content: "", language: "te", status: "published" }) });
  assert.equal(rejected.status, 400, "missing article content must fail before a database write");
  const result = await rejected.json(); assert.match(result.error, /article content.*required/i);
  console.log("PASS server publication validation; no story written");
}
console.log("All smoke checks passed.");
