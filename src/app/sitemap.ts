import type { MetadataRoute } from "next";
import { getPublicSitemapArticles, getCategories } from "@/lib/data";
import { articleLastModified } from "@/lib/editorial";
import { articleUrl, SITE_URL, trustLinks, POLICY_DATE } from "@/lib/site-config";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, articles] = await Promise.all([getCategories(), getPublicSitemapArticles()]);
  const authors = new Set(articles.flatMap(({ authors }) => authors && authors.role !== "bot" && authors.name.trim() ? [authors.id] : []));
  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/latest` },
    ...trustLinks.map((link) => ({ url: SITE_URL + link.href, lastModified: new Date(POLICY_DATE) })),
    ...categories.filter((c) => c.language === "te").map((c) => ({ url: `${SITE_URL}/${encodeURIComponent(c.slug)}` })),
    ...Array.from(authors, (id) => ({ url: `${SITE_URL}/author/${id}` })),
    ...articles.map((article) => ({ url: articleUrl(article.slug), lastModified: articleLastModified(article) })),
  ];
}
