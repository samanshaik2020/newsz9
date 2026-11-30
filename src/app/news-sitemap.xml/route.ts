import { getPublicSitemapArticles } from "@/lib/data";
import { articleUrl, publisher } from "@/lib/site-config";
import { escapeXml } from "@/lib/xml";

const twoDaysInMilliseconds = 48 * 60 * 60 * 1000;

export async function GET() {
  const articles = await getPublicSitemapArticles(new Date(Date.now() - twoDaysInMilliseconds));
  const entries = articles.map((article) => `  <url>
    <loc>${escapeXml(articleUrl(article.slug))}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(publisher.brand)}</news:name>
        <news:language>${article.language}</news:language>
      </news:publication>
      <news:publication_date>${new Date(article.published_at!).toISOString()}</news:publication_date>
      <news:title>${escapeXml(article.title)}</news:title>
    </news:news>
  </url>`);

  if (!entries.length) {
    // Search Console expects a <url> even when no story qualifies for news markup.
    const [latestStory] = await getPublicSitemapArticles(undefined, 1);
    if (latestStory) entries.push(`  <url><loc>${escapeXml(articleUrl(latestStory.slug))}</loc></url>`);
  }

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${entries.join("\n")}
</urlset>`, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=60" },
  });
}
