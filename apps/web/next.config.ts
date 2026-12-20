import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@kivo/shared",
    "@kivo/ai",
    "@kivo/database",
    "@kivo/realtime",
  ],
  cacheComponents: true,
  partialPrefetching: true,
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
