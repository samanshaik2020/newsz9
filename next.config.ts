import type { NextConfig } from "next";
import { NEWSZ9_URL } from "./src/lib/site-config";
import { imageRemotePatterns } from "./src/lib/image-config";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "newsz9\\.com" }],
        destination: `${NEWSZ9_URL}/:path*`,
        permanent: true,
      },
      { source: "/about", destination: "/about-us", permanent: true },
      { source: "/contact", destination: "/contact-us", permanent: true },
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
    ];
  },
  images: {
    remotePatterns: imageRemotePatterns,
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
