import type { ComponentType } from "react";
import { containsTeluguText } from "@/lib/utils";
import type { ArticleTemplateProps } from "./ArticleContent";
import Template1 from "./Template1_SplitLeft";
import Template2 from "./Template2_SplitRight";
import Template3 from "./Template3_Magazine";
import Template4 from "./Template4_HeroOverlay";

const templates: Record<string, ComponentType<ArticleTemplateProps>> = {
  template_1: Template1,
  template_2: Template2,
  template_3: Template3,
  template_4: Template4,
};

export default function TemplateRenderer({ article, ...content }: ArticleTemplateProps) {
  const Component = templates[article.template] ?? Template1;

  const isTelugu =
    article.language === "te" ||
    containsTeluguText(article.title) ||
    containsTeluguText(article.summary) ||
    containsTeluguText(article.content);

  return (
    <div className={isTelugu ? "telugu-article" : undefined} lang={isTelugu ? "te" : "en"}>
      {article.content_kind && article.content_kind !== "news" && <aside className="mx-auto max-w-6xl border-b border-amber-200 bg-amber-50 px-4 py-3 font-bold">
        {article.content_kind === "sponsored" ? `Sponsored Article — Sponsor: ${article.sponsor_name ?? ""}` : article.content_kind === "opinion" ? "Opinion — The View of the Author" : "Analysis — Background and Research"}
      </aside>}
      <Component article={article} {...content} />
    </div>
  );
}
