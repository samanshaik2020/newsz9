import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { JsonLd } from "@/components/site/JsonLd";
import { getCategories } from "@/lib/data";
import { publisherSchema } from "@/lib/structured-data";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await getCategories();

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950">
      <JsonLd data={{ "@context": "https://schema.org", ...publisherSchema }} />
      <Header categories={categories} />
      <main id="main-content" className="flex-1">{children}</main>
      <Footer categories={categories} />
    </div>
  );
}
