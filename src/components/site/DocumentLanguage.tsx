"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { getPageLanguage } from "@/lib/language";

export function DocumentLanguage() {
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.lang = getPageLanguage(pathname);
  }, [pathname]);
  return null;
}
