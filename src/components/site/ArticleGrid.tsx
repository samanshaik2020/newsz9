import type { ArticleListItem } from "@/types";
import { ArticleCard } from "./ArticleCard";

export function ArticleGrid({ articles, heading, showExcerpt }: {
  articles: ArticleListItem[];
  heading?: "h2" | "h3";
  showExcerpt?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
      {articles.map((article) => (
        <ArticleCard article={article} key={article.id} heading={heading} showExcerpt={showExcerpt} />
      ))}
    </div>
  );
}
