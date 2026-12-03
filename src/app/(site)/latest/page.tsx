import type { Metadata } from "next";
import Link from "next/link";
import { ArticleGrid } from "@/components/site/ArticleGrid";
import { getPublishedArticles } from "@/lib/data";
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ page?: string }> }): Promise<Metadata> {
  const page = Math.max(1, Math.min(10000, parseInt((await searchParams).page ?? "1") || 1));
  return { title: "Latest News | NEWSZ9", alternates: { canonical: page === 1 ? "/latest" : `/latest?page=${page}` } };
}
export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Math.min(10000, parseInt((await searchParams).page ?? "1") || 1));
  const articles = await getPublishedArticles(21, (page - 1) * 20);
  return <div className="site-frame py-8"><h1 className="mb-8 text-4xl font-bold">Latest News</h1>{articles.length ? <ArticleGrid articles={articles.slice(0, 20)} /> : <p>No articles are available right now.</p>}<nav aria-label="News pagination" className="mt-8 flex gap-6 text-red-700">{page > 1 && <Link href={`/latest?page=${page - 1}`}>← Previous Page</Link>}{articles.length > 20 && <Link href={`/latest?page=${page + 1}`}>Next Page →</Link>}</nav></div>;
}
