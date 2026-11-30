const supabasePublicImages = "/storage/v1/object/public/";

function getSupabaseHostname() {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return null;
  }
}

const supabaseHostname = getSupabaseHostname();

export const imageRemotePatterns = [
  ...(supabaseHostname ? [{ protocol: "https" as const, hostname: supabaseHostname, pathname: `${supabasePublicImages}**` }] : []),
  { protocol: "https" as const, hostname: "images.unsplash.com", pathname: "/**" },
];

export function supportsImageOptimization(src: string) {
  const url = new URL(src);
  return url.protocol === "https:" && imageRemotePatterns.some(({ hostname, pathname }) =>
    url.hostname === hostname && url.pathname.startsWith(pathname.slice(0, -2)),
  );
}
