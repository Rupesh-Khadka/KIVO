import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@kivo/shared", "@kivo/database"],
  cacheComponents: true,
  partialPrefetching: true,
  // The owner's start page used to be /dashboard; keep old links working.
  redirects: () => [
    { source: "/dashboard", destination: "/home", permanent: false },
  ],
  // The embed script keeps one address, so updates reach sites in 5 minutes.
  headers: () => [
    {
      source: "/embed.js",
      headers: [{ key: "Cache-Control", value: "public, max-age=300" }],
    },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
