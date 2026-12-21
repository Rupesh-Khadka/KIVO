import path from "node:path";
import { defineConfig as ormConfig } from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";

// The Prisma CLI reads the database URL from apps/web/.env.local (git-ignored),
// the same file Next.js loads, so there is one place for local secrets.
// Migrations must use the DIRECT (non-pooled) URL of the Neon Development
// branch. Environment variables already set in the shell take precedence.
try {
  process.loadEnvFile(
    path.resolve(import.meta.dirname, "../../apps/web/.env.local"),
  );
} catch {
  // No env file (e.g. CI): rely on the process environment.
}

// Guard against migrating the wrong database: only the Neon Development
// branch endpoint is allowed unless KIVO_DB_TARGET=production is set on
// purpose. Prints the host only, never credentials.
const DEV_HOST_PREFIX = "ep-sweet-tree";
const directUrl = process.env["DIRECT_DATABASE_URL"] ?? "";
if (directUrl) {
  let host: string;
  try {
    host = new URL(directUrl).hostname;
  } catch {
    throw new Error("[prisma] DIRECT_DATABASE_URL is not a valid URL.");
  }
  console.error("[prisma] target host:", host);
  if (
    !host.startsWith(DEV_HOST_PREFIX) &&
    process.env["KIVO_DB_TARGET"] !== "production"
  ) {
    throw new Error(
      `[prisma] Refusing to use ${host}: it is not the Neon Development branch (${DEV_HOST_PREFIX}…). ` +
        "Set KIVO_DB_TARGET=production to target another database on purpose.",
    );
  }
}

export default definePrismaConfig({
  orm: ormConfig({
    contract: "./src/prisma/schema/*.prisma",
    output: "./src/prisma",
    migrations: { dir: "./migrations" },
    db: {
      connection: directUrl,
    },
  }),
});
