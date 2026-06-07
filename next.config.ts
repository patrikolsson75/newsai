import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // All HTML pages — never let iOS/Safari cache these on the client.
        // New deploys generate new JS chunk hashes; if the HTML is stale the
        // old hashes no longer exist and the app silently runs old code.
        // _next/static assets are excluded: they are content-addressed and
        // safe to cache long-term via Vercel's default CDN headers.
        source: "/((?!_next/static|_next/image|favicon\\.ico).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          { key: "Pragma", value: "no-cache" },
          { key: "Expires", value: "0" },
        ],
      },
    ];
  },
};

export default nextConfig;
