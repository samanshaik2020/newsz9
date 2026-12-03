import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BreakingTicker } from "@/components/site/BreakingTicker";
import { CategorySection } from "@/components/site/CategorySection";
import { HeroSplit } from "@/components/site/HeroSplit";
import { HomeRefresh } from "@/components/site/HomeRefresh";
import { JsonLd } from "@/components/site/JsonLd";
import { ArticleGrid } from "@/components/site/ArticleGrid";
import { HeadlineList } from "@/components/site/HeadlineList";
import { getBreakingNews, getCategories, getPublishedArticles } from "@/lib/data";
import { composeHomepage, normalizedText } from "@/lib/editorial";
import { websiteSchema } from "@/lib/structured-data";

export const metadata: Metadata = { title: "NEWSZ9 | Latest Telugu News", alternates: { canonical: "/" } };
export default async function Home({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  if ((await searchParams).lang) redirect("/");
  const [categories, breaking, articles] = await Promise.all([getCategories(), getBreakingNews(), getPublishedArticles(100)]);
  const teluguCategories = categories.filter((c) => c.language === "te");
  const { lead, top, latest, sections, trending } = composeHomepage(articles, teluguCategories);
  const used = [lead, ...top, ...latest, ...sections.flatMap((s) => s.articles), ...trending].filter(Boolean);
  const tickerItems = breaking.filter((b) => !used.some((a) => a && (b.url === `/article/${a.slug}` || normalizedText(b.headline) === normalizedText(a.title)))).map((b) => {
    // Old hand-entered root story URLs no longer resolve to article pages.
    const validPath = b.url === "/" || b.url === "/latest" || b.url?.startsWith("/article/") || teluguCategories.some((c) => b.url === `/${c.slug}`);
    return b.url?.startsWith("/") && !validPath ? { ...b, url: null } : b;
  });
  return <>
    <JsonLd data={{ "@context": "https://schema.org", ...websiteSchema }} />
    <HomeRefresh />
    <BreakingTicker items={tickerItems} />
    <div className="site-frame grid min-w-0 gap-8 py-6 sm:gap-10">
      <div className={`grid items-start gap-6 ${trending.length ? "lg:grid-cols-[minmax(0,1fr)_minmax(220px,20%)]" : ""}`}>
        {lead ? <HeroSplit featured={lead} sideArticles={top} /> : <section lang="en" className="rounded border bg-zinc-50 p-8 telugu-copy"><h1 className="text-3xl font-bold">Latest Telugu News</h1><p className="mt-4">No articles are available right now. Please check back later.</p><Link className="mt-4 inline-block text-red-700 underline" href="/about-us">Learn About Our Publication</Link></section>}
        {trending.length > 0 && <aside className="hidden lg:block">
          <HeadlineList title="Most Read" articles={trending} ranked />
        </aside>}
      </div>
      {latest.length > 0 && <section><div className="section-heading"><h2 className="section-heading__title">Latest News</h2><Link className="section-heading__link" href="/latest">More News →</Link></div><ArticleGrid articles={latest} heading="h3" /></section>}
      {sections.map((s) => <CategorySection key={s.category.id} articles={s.articles} category={s.category} />)}
      <section lang="en" className="rounded-lg border-l-4 border-red-700 bg-zinc-50 p-6 telugu-copy"><h2 className="text-2xl font-bold">Explore the Evidence Behind the News</h2><p className="mt-2">Read our reporting standards, sources, and corrections policy. Share important news from your area with supporting evidence.</p><div className="mt-4 flex flex-wrap gap-5 text-red-700 underline"><Link href="/editorial-policy">Our Editorial Standards</Link><Link href="/contact-us">Send a News Tip</Link></div></section>
    </div>
  </>;
}
