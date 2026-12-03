import Link from "next/link";
import type { ArticleListItem } from "@/types";

export function HeadlineList({ title, articles, ranked = false }: {
  title: string;
  articles: ArticleListItem[];
  ranked?: boolean;
}) {
  if (!articles.length) return null;
  const List = ranked ? "ol" : "ul";

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <h2 className="border-t-3 border-t-[var(--color-news-red)]! bg-zinc-50 px-4 py-3 text-sm font-black uppercase text-[var(--color-news-dark)]" lang="en">
        {title}
      </h2>
      <List className="divide-y divide-zinc-200">
        {articles.map((article, index) => (
          <li key={article.id}>
            <Link
              className="flex items-start gap-3 px-4 py-3 text-sm font-bold leading-6 hover:bg-zinc-50 hover:text-red-700 focus-visible:-outline-offset-4 telugu-copy"
              href={`/article/${article.slug}`}
              lang="te"
            >
              {ranked && <span className="shrink-0 text-xs leading-6 font-black tabular-nums text-[var(--color-news-red)]" aria-hidden="true">{index + 1}</span>}
              <span className="min-w-0 [overflow-wrap:anywhere]">{article.title}</span>
            </Link>
          </li>
        ))}
      </List>
    </section>
  );
}
