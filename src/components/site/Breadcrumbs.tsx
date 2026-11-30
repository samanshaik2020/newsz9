import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { SITE_URL } from "@/lib/site-config";
import { JsonLd } from "./JsonLd";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_URL}/`,
      },
      ...items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 2,
        name: item.label,
        ...(item.href
          ? {
              item: new URL(item.href, SITE_URL).href,
            }
          : {}),
      })),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <nav
        aria-label="Breadcrumbs"
        className="flex items-center gap-1.5 overflow-x-auto text-sm text-zinc-500"
      >
        <Link
          aria-label="Home"
          className="shrink-0 text-zinc-400 hover:text-red-600"
          href="/"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
        </Link>
        {items.map((item, index) => (
          <span className="flex items-center gap-1.5" key={item.label}>
            <ChevronRight
              className="h-3.5 w-3.5 shrink-0 text-zinc-300"
              aria-hidden="true"
            />
            {item.href && index < items.length - 1 ? (
              <Link
                className="shrink-0 font-medium hover:text-red-600"
                href={item.href}
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="truncate font-semibold text-zinc-700">
                {item.label}
              </span>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
