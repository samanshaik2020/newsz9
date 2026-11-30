import { NextResponse, type NextRequest } from "next/server";
import { getPageLanguage } from "@/lib/language";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-newsz9-language", getPageLanguage(request.nextUrl.pathname));
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: "/((?!api(?:/|$)|_next/|.*\\.[a-zA-Z0-9]+$).*)",
};
