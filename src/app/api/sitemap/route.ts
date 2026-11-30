import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site-config";

export function GET() { return NextResponse.redirect(`${SITE_URL}/sitemap.xml`, 308); }
