import { categoryDisplayName } from "@/lib/language";
import Image from "@/components/NewsImage";
import Link from "next/link";
import { cn, containsTeluguText, formatDate, getImageSrc } from "@/lib/utils";
import type { ArticleListItem } from "@/types";
import { VerifiedAuthor } from "./VerifiedAuthor";

function CompactHeroItem({ article }: { article: ArticleListItem }) {
  const imageSrc = getImageSrc(article.cover_image);
  const isTelugu =
    article.language === "te" ||
    containsTeluguText(article.title) ||
    containsTeluguText(article.summary);

  return (
    <article
      className={cn(
        "group grid grid-cols-[minmax(0,33%)_minmax(0,1fr)] items-start gap-3 border-b border-zinc-200 py-3 last:border-b-0",
        isTelugu && "telugu-copy",
      )}
      lang={isTelugu ? "te" : undefined}
    >
      <Link
        className="relative block aspect-[16/10] overflow-hidden rounded-sm bg-zinc-100"
        href={`/article/${article.slug}`}
      >
        {imageSrc ? (
          <Image
            alt={article.cover_alt?.trim() || article.title}
            className="object-cover transition duration-300 group-hover:scale-[1.04]"
            fetchPriority="low"
            fill
            optimizeRemote
            sizes="(min-width: 1024px) 120px, (min-width: 768px) 108px, 32vw"
            src={imageSrc}
          />
        ) : (
          <span className="grid h-full place-items-center text-[10px] font-black uppercase text-zinc-500">
            News
          </span>
        )}
      </Link>
      <div className="min-w-0">
        <p className="category-label text-[10px] font-black uppercase text-[var(--color-news-red)]">
          {categoryDisplayName(article.categories)}
        </p>
        <h3 className="mt-1 text-sm font-black leading-snug text-zinc-950">
          <Link className="line-clamp-3 hover:text-[var(--color-news-red)]" href={`/article/${article.slug}`}>
            {article.title}
          </Link>
        </h3>
        <VerifiedAuthor
          className="mt-2 max-w-full text-[11px]"
          author={article.authors}
        />
      </div>
    </article>
  );
}

export function HeroSplit({
  featured,
  sideArticles,
}: {
  featured: ArticleListItem;
  sideArticles: ArticleListItem[];
}) {
  const imageSrc = getImageSrc(featured.cover_image);
  const isTelugu =
    featured.language === "te" ||
    containsTeluguText(featured.title) ||
    containsTeluguText(featured.summary);

  return (
    <section className={`grid min-w-0 gap-6 ${sideArticles.length ? "md:grid-cols-[minmax(0,1.75fr)_minmax(230px,1fr)]" : ""}`}>
      <article
        className={cn("group border-b border-zinc-200 pb-5", isTelugu && "telugu-copy")}
        lang={isTelugu ? "te" : undefined}
      >
        <Link
          className="relative block aspect-[16/10] overflow-hidden rounded-sm bg-zinc-100"
          href={`/article/${featured.slug}`}
        >
          {imageSrc ? (
            <Image
              alt={featured.cover_alt?.trim() || featured.title}
              className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              fetchPriority="high"
              height={500}
              loading="eager"
              optimizeRemote
              sizes={sideArticles.length ? "(min-width: 1536px) 730px, (min-width: 1024px) 50vw, (min-width: 768px) 62vw, calc(100vw - 2rem)" : "(min-width: 1536px) 1472px, calc(100vw - 2rem)"}
              src={imageSrc}
              width={800}
            />
          ) : (
            <span className="grid h-full place-items-center text-sm font-black uppercase text-zinc-500">
              NEWSZ9
            </span>
          )}
          <span className="category-label absolute left-3 top-3 bg-[var(--color-news-red)] px-2.5 py-1 text-[11px] font-black uppercase text-white">
            {categoryDisplayName(featured.categories, "Top Story")}
          </span>
        </Link>
        <h1 className="mt-4 text-2xl font-black leading-tight text-zinc-950 sm:text-4xl">
          <Link className="line-clamp-2 hover:text-[var(--color-news-red)]" href={`/article/${featured.slug}`}>
            {featured.title}
          </Link>
        </h1>
        {featured.summary ? (
          <p className="mt-2 line-clamp-2 text-base leading-7 text-zinc-700">
            {featured.summary}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-500">
          <VerifiedAuthor author={featured.authors} />
          <time dateTime={featured.published_at ?? featured.created_at}>
            {formatDate(featured.published_at ?? featured.created_at)}
          </time>
        </div>
      </article>

      {sideArticles.length > 0 && <div className="border-t-3 border-t-[var(--color-news-red)]! bg-white">
        <div className="flex items-center justify-between border-b border-zinc-200 py-2">
          <h2 className="section-heading__title border-l-0 pl-0 text-lg">
            Top News
          </h2>
          <Link className="section-heading__link" href="/latest">
            View More
          </Link>
        </div>
        <div>
          {sideArticles.slice(0, 5).map((article) => (
            <CompactHeroItem article={article} key={article.id} />
          ))}
        </div>
      </div>}
    </section>
  );
}
