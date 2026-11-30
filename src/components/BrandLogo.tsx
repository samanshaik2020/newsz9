import Image from "next/image";
import { NEWSZ9_MARK, NEWSZ9_WORDMARK } from "@/lib/branding";

export function BrandLogo({
  variant = "wordmark",
  className = "block h-auto w-full",
  eager = false,
}: {
  variant?: "wordmark" | "mark";
  className?: string;
  eager?: boolean;
}) {
  const logo = variant === "mark" ? NEWSZ9_MARK : NEWSZ9_WORDMARK;
  return (
    <Image
      alt="NEWSZ9"
      className={className}
      fetchPriority={eager ? "low" : undefined}
      height={logo.height}
      loading={eager ? "eager" : "lazy"}
      src={logo.src}
      unoptimized
      width={logo.width}
    />
  );
}
