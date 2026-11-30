import { authorDisplayName } from "@/lib/authors";
import { JsonLd } from "@/components/site/JsonLd";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getAuthorArticles, getPublicAuthor } from "@/lib/data";
import { ArticleGrid } from "@/components/site/ArticleGrid";
import NewsImage from "@/components/NewsImage";
import { SITE_URL } from "@/lib/site-config";
import { containsTeluguText, getImageSrc } from "@/lib/utils";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params; const author = await getPublicAuthor(id);
  if (!author) return { title: "Author Not Found", robots: { index: false } };
  return { title: `${authorDisplayName(author.name)} | Author Profile`, description: author.bio ?? undefined, alternates: { canonical: `/author/${id}` } };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const author = await getPublicAuthor(id); if (!author) notFound();
  const articles = await getAuthorArticles(id);
  const name = authorDisplayName(author.name);
  const profileUrl = `${SITE_URL}/author/${id}`;
  const avatar = getImageSrc(author.avatar_url);
  const person = { "@context": "https://schema.org", "@type": "ProfilePage", url: profileUrl, mainEntity: { "@type": "Person", name, url: profileUrl, description: author.bio ?? undefined, image: avatar ? new URL(avatar, SITE_URL).href : undefined, knowsAbout: author.expertise ?? undefined } };
  return <div className="mx-auto max-w-6xl px-4 py-10">
    <JsonLd data={person} />
    <p lang="en" className="text-red-700">Author Profile</p><h1 lang={containsTeluguText(name) ? "te" : "en"} className="mt-3 text-4xl font-bold">{name}</h1>
    {avatar && <div className="mt-5"><NewsImage alt={name} src={avatar} width={144} height={144} className="h-36 w-36 rounded-full object-cover" /></div>}
    {author.bio && <p className="mt-5 max-w-3xl text-xl leading-9 telugu-copy" lang={containsTeluguText(author.bio) ? "te" : "en"}>{author.bio}</p>}
    {author.expertise && <p lang="en" className="mt-4">Areas of expertise: <span lang={containsTeluguText(author.expertise) ? "te" : "en"}>{author.expertise}</span></p>}
    {author.credentials && <p className="mt-4">Credentials: {author.credentials}</p>}
    <Link className="mt-5 inline-block text-red-700 underline" href="/contact-us">Contact Us About This Author</Link>
    <h2 className="mb-6 mt-10 text-2xl font-bold">Articles by This Author</h2>{articles.length ? <ArticleGrid articles={articles} /> : <p>No published articles yet.</p>}
  </div>;
}
