import { categoryDisplayName } from "@/lib/language";
import Image from "@/components/NewsImage";
import { VerifiedAuthor } from "@/components/site/VerifiedAuthor";
import { ArticleContent, type ArticleTemplateProps } from "./ArticleContent";
import { formatDate, getImageSrc } from "@/lib/utils";
import { NEWSZ9_WORDMARK } from "@/lib/branding";

export default function Template2({ article, ...content }: ArticleTemplateProps) {
  const coverImage = getImageSrc(article.cover_image);
  const imageSrc = coverImage ?? NEWSZ9_WORDMARK.src;
  const categoryName = categoryDisplayName(article.categories);

  return (
    <article className="py-8">
      {/* ── Split header: Details LEFT | Image RIGHT ── */}
      <div className="site-frame grid items-center gap-6 md:grid-cols-2 lg:gap-8">
        {/* Left — Title, author, date, summary */}
        <div className="flex flex-col justify-center md:order-1">
          <span className="text-xs font-black uppercase tracking-widest text-red-700">
            {categoryName}
          </span>
          <h1 className="mt-2 text-2xl font-black leading-tight text-zinc-950 md:text-4xl lg:text-[2.75rem]">
            {article.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-zinc-500">
            <VerifiedAuthor author={article.authors} />
            <span className="h-1 w-1 rounded-full bg-zinc-400" />
            <time dateTime={article.published_at ?? undefined}>{formatDate(article.published_at)}</time>
          </div>
          {article.summary ? (
            <p className="mt-5 border-l-4 border-red-700 pl-4 text-base leading-7 text-zinc-600 md:text-lg md:leading-8">
              {article.summary}
            </p>
          ) : null}
        </div>

        {/* Right — Cover image */}
        <figure className="relative overflow-hidden rounded-xl bg-zinc-100 shadow-lg md:order-2">
          <Image
            alt={article.cover_alt || article.title}
            className={
              coverImage
                ? "aspect-[4/3] w-full object-cover"
                : "aspect-[4/3] w-full object-contain p-8"
            }
            height={570}
            optimizeRemote
            preload
            sizes="(min-width: 1536px) 720px, (min-width: 768px) 47vw, calc(100vw - 2rem)"
            src={imageSrc}
            width={760}
          />
          <span className="absolute right-3 top-3 rounded bg-red-700 px-3 py-1 text-xs font-black uppercase tracking-wide text-white shadow-md">
            {categoryName}
          </span>
        </figure>
      </div>

      <ArticleContent article={article} {...content} className="mt-8 md:mt-10" />
    </article>
  );
}
