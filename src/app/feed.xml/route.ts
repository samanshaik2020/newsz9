import { getPublishedArticles } from "@/lib/data";
import { articleUrl, SITE_URL } from "@/lib/site-config";
import { stripHtml } from "@/lib/utils";
import { escapeXml } from "@/lib/xml";

export async function GET() {
  const articles = await getPublishedArticles(50, 0, "te");

  const items = articles
    .map((article) => {
      const pubDate = article.published_at
        ? new Date(article.published_at).toUTCString()
        : new Date(article.created_at).toUTCString();

      const description = article.summary
        ? escapeXml(stripHtml(article.summary))
        : escapeXml(article.title);
      const url = escapeXml(articleUrl(article.slug));

      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${description}</description>
      <pubDate>${pubDate}</pubDate>
      ${article.categories?.name ? `<category>${escapeXml(article.categories.name)}</category>` : ""}
    </item>`;
    })
    .join("\n");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>NEWSZ9</title>
    <link>${SITE_URL}/</link>
    <description>Latest news and background for Telugu readers.</description>
    <language>te-in</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(feed, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
