import { cache } from "react";
import { getArticlesByCategory, getPublishedArticles, getTrendingArticles } from "@/lib/data";
import { uniqueArticles } from "@/lib/editorial";
import type { Article, ArticleListItem } from "@/types";
import { HeadlineList } from "./HeadlineList";
import { RelatedArticles } from "./RelatedArticles";

const getRecommendations = cache(async (article: Article) => {
  const [categoryArticles, trendingArticles, latestArticles] = await Promise.all([
    article.categories?.slug
      ? getArticlesByCategory(article.categories.slug)
      : Promise.resolve([]),
    getTrendingArticles(12),
    getPublishedArticles(20).catch(() => []),
  ]);
  const used: ArticleListItem[] = [article];
  function take(candidates: ArticleListItem[], count: number) {
    const selected = uniqueArticles([...used, ...candidates]).slice(used.length, used.length + count);
    used.push(...selected);
    return selected;
  }

  const related = take(categoryArticles, 4);
  const more = take([...trendingArticles, ...latestArticles], 4);
  const latest = take(latestArticles, 5);
  const headlines = take([...categoryArticles, ...trendingArticles, ...latestArticles], 5);
  return { related, more, latest, headlines };
});

export async function ArticleRecommendations({ article }: { article: Article }) {
  const { related, more } = await getRecommendations(article);
  return <RelatedArticles articles={related} moreStories={more} />;
}

export async function ArticleSidebar({ article, latest = false }: { article: Article; latest?: boolean }) {
  const recommendations = await getRecommendations(article);
  const articles = latest ? recommendations.latest : recommendations.headlines;
  const title = latest ? "Latest News" : "More Headlines";

  return articles.length > 0 && (
    <aside aria-label={title}>
      <HeadlineList title={title} articles={articles} />
    </aside>
  );
}
