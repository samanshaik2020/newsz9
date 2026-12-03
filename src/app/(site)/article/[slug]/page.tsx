import { categoryDisplayName } from "@/lib/language";
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { ArticleRecommendations, ArticleSidebar } from "@/components/site/ArticleRecommendations";
import { JsonLd } from "@/components/site/JsonLd";
import { ShareButtons } from "@/components/site/ShareButtons";
import TemplateRenderer from "@/components/templates/TemplateRenderer";
import { publicByline } from "@/lib/authors";
import { getArticleBySlug } from "@/lib/data";
import { articleLastModified, isIndexableArticle } from "@/lib/editorial";
import { getImageSrc, stripHtml } from "@/lib/utils";
import { maybeCreateClient } from "@/lib/supabase";
import { SITE_URL, articleUrl, publisher } from "@/lib/site-config";
import { publisherSchema } from "@/lib/structured-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return { title: "Article Not Found | NEWSZ9", robots: { index: false } };
  }

  const description = article.summary
    ? stripHtml(article.summary).slice(0, 160)
    : stripHtml(article.content).slice(0, 160);

  const coverImage = getImageSrc(article.cover_image);
  const url = articleUrl(article.slug);
  const byline = publicByline(article.authors);
  const authorUrl = new URL(byline.href, SITE_URL).href;

  return {
    title: `${article.title} | NEWSZ9`,
    description,
    keywords: [
      article.categories?.name,
      "NEWSZ9",
      "Latest News",
      article.language === "te" ? "Telugu News" : undefined,
    ].filter(Boolean) as string[],
    authors: [{ name: byline.name, url: authorUrl }],
    publisher: publisher.brand,
    openGraph: {
      title: article.title,
      description,
      url,
      siteName: "NEWSZ9",
      type: "article",
      publishedTime: article.published_at ?? undefined,
      modifiedTime: articleLastModified(article),
      authors: [authorUrl],
      section: article.categories?.name ?? "News",
      locale: "te_IN",
      ...(coverImage
        ? {
            images: [
              {
                url: coverImage,
                alt: article.cover_alt?.trim() || article.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: coverImage ? "summary_large_image" : "summary",
      title: article.title,
      description,
      ...(coverImage ? { images: [coverImage] } : {}),
    },
    alternates: {
      canonical: url,
    },
    robots: isIndexableArticle(article) ? undefined : { index: false, follow: true },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  const supabase = maybeCreateClient();
  if (supabase) {
    after(async () => {
      await supabase.rpc("increment_views", { article_id: article.id });
    });
  }

  const url = articleUrl(article.slug);

  // Breadcrumb trail
  const breadcrumbItems = [
    ...(article.categories
      ? [{ label: categoryDisplayName(article.categories), href: `/${encodeURIComponent(article.categories.slug)}` }]
      : []),
    { label: article.title, href: `/article/${encodeURIComponent(article.slug)}` },
  ];

  // JSON-LD NewsArticle structured data
  const byline = publicByline(article.authors);
  const images = [article.cover_image, ...(article.enable_gallery ? article.gallery_images ?? [] : [])]
    .map(getImageSrc)
    .flatMap((image) => image ? [new URL(image, SITE_URL).href] : []);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: stripHtml(article.summary || article.content).slice(0, 200),
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: article.published_at ?? article.created_at,
    dateModified: articleLastModified(article),
    author: {
      "@type": byline.type,
      name: byline.name,
      url: new URL(byline.href, SITE_URL).href,
    },
    publisher: publisherSchema,
    ...(images.length ? { image: [...new Set(images)] } : {}),
    ...(article.categories
      ? { articleSection: article.categories.name }
      : {}),
    inLanguage: article.language,
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="site-frame pt-4">
        <Breadcrumbs items={breadcrumbItems} />
      </div>
      <TemplateRenderer
        article={article}
        sidebars={{
          left: <Suspense fallback={null}><ArticleSidebar article={article} latest /></Suspense>,
          right: <Suspense fallback={null}><ArticleSidebar article={article} /></Suspense>,
        }}
        afterContent={<div className="mt-6"><ShareButtons url={url} title={article.title} summary={article.summary} /></div>}
      />
      <Suspense fallback={null}>
        <ArticleRecommendations article={article} />
      </Suspense>
    </>
  );
}
