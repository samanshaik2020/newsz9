import { categoryDisplayName } from "@/lib/language";
import Image from "@/components/NewsImage";
import Link from "next/link";
import { cn, containsTeluguText, formatDate, getImageSrc } from "@/lib/utils";
import type { ArticleListItem } from "@/types";
import { VerifiedAuthor } from "./VerifiedAuthor";

export function ArticleCard({
  article,
  heading: Heading = "h2",
  priority = false,
  showExcerpt = true,
}: {
  article: ArticleListItem;
  heading?: "h2" | "h3";
  priority?: boolean;
  showExcerpt?: boolean;
}) {
  const imageSrc = getImageSrc(article.cover_image);
  const articleHref = `/article/${article.slug}`;
  const isTelugu =
    article.language === "te" ||
    containsTeluguText(article.title) ||
    containsTeluguText(article.summary);

  return (
    <article
      className={cn(
        "group relative flex h-full min-w-0 flex-col border-b border-zinc-200 pb-4",
        isTelugu && "telugu-copy",
      )}
      lang={isTelugu ? "te" : undefined}
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded bg-zinc-100">
        {imageSrc ? (
          <Image
            alt={article.cover_alt?.trim() || article.title}
            className="object-cover transition duration-300 group-hover:scale-[1.04]"
            fill
            optimizeRemote
            priority={priority}
            sizes="(min-width: 1536px) 357px, (min-width: 1024px) 24vw, (min-width: 640px) 48vw, calc(100vw - 2rem)"
            src={imageSrc}
          />
        ) : (
          <span className="grid h-full place-items-center text-xs font-black uppercase text-zinc-500">
            NEWSZ9
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        <Link
          className="category-label relative z-10 self-start text-[11px] font-black uppercase text-[var(--color-news-red)] hover:text-red-800"
          href={article.categories ? `/${article.categories.slug}` : "/latest"}
        >
          {categoryDisplayName(article.categories)}
        </Link>
        <Heading className="mt-1 text-[17px] font-black leading-snug text-zinc-950">
          <Link className="line-clamp-2 [overflow-wrap:anywhere] after:absolute after:inset-0 group-hover:text-[var(--color-news-red)]" href={articleHref}>
            {article.title}
          </Link>
        </Heading>
        {showExcerpt && article.summary ? (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-600">
            {article.summary}
          </p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 text-xs text-zinc-500">
          <VerifiedAuthor
            className="relative z-10 max-w-[70%] text-xs"
            author={article.authors}
          />
          <time
            className="font-semibold uppercase"
            dateTime={article.published_at ?? article.created_at}
          >
            {formatDate(article.published_at ?? article.created_at)}
          </time>
        </div>
      </div>
    </article>
  );
}
