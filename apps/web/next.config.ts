import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@kivo/shared", "@kivo/database"],
  cacheComponents: true,
  partialPrefetching: true,
  // The owner's start page used to be /dashboard; keep old links working.
  redirects: () => [
    { source: "/dashboard", destination: "/home", permanent: false },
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
