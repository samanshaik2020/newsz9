import type { ReactNode } from "react";
import type { Article } from "@/types";
import { processArticleHtml } from "@/lib/utils";
import { ArticleAuthorFooter } from "@/components/site/ArticleAuthorFooter";
import { ArticleGallery } from "./ArticleGallery";

export type ArticleTemplateProps = {
  article: Article;
  sidebars?: { left: ReactNode; right: ReactNode };
  afterContent?: ReactNode;
};

export function ArticleContent({ article, sidebars, afterContent, className = "", bodyClassName = "" }: ArticleTemplateProps & {
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={`site-frame grid ${sidebars ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,46rem)_minmax(0,1fr)] xl:gap-x-8" : ""} ${className}`}>
      <div className={`mx-auto w-full min-w-0 max-w-3xl ${sidebars ? "xl:col-start-2 xl:row-start-1" : ""}`}>
        <ArticleGallery article={article} className="mb-8" />
        <div
          className={`article-body [overflow-wrap:anywhere] ${bodyClassName}`}
          dangerouslySetInnerHTML={{ __html: processArticleHtml(article.content, article.content_kind === "sponsored") }}
        />
        <ArticleAuthorFooter article={article} />
        {afterContent}
      </div>
      {sidebars && <>
        <div className="sticky top-6 hidden min-w-0 self-start xl:col-start-1 xl:row-start-1 xl:block">
          {sidebars.left}
        </div>
        <div className="sticky top-6 hidden min-w-0 self-start xl:col-start-3 xl:row-start-1 xl:block">
          {sidebars.right}
        </div>
      </>}
    </div>
  );
}
