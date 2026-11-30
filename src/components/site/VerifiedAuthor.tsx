import Link from "next/link";
import { cn, containsTeluguText } from "@/lib/utils";
import { publicByline } from "@/lib/authors";
import type { Author } from "@/types";
// Retained name for template compatibility. No verification claim is made.
export function VerifiedAuthor({ className, inverse = false, author }: { className?: string; inverse?: boolean; author?: Author | null }) {
  const byline = publicByline(author);
  return <Link className={cn("inline-flex min-w-0 font-semibold hover:underline", inverse ? "text-white" : "text-zinc-700", className)} href={byline.href}>
    <span className="truncate" lang="en">By: <span lang={containsTeluguText(byline.name) ? "te" : undefined}>{byline.name}</span></span>
  </Link>;
}
