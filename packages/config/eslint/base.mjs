import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

export const baseEslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    settings: {
      react: {
        version: "19",
      },
      next: {
        rootDir: "apps/web/",
      },
    },
  },
  prettier,
  globalIgnores([
    "**/node_modules/**",
    "**/.pnpm-store/**",
    "**/.next/**",
    "**/out/**",
    "**/build/**",
    "**/dist/**",
    "**/.wrangler/**",
    "**/next-env.d.ts",
    "apps/web/public/embed.js",
    // Emitted by `prisma contract emit` / `prisma migration plan`.
    "packages/database/src/prisma/contract.d.ts",
    "packages/database/migrations/**",
  ]),
]);
