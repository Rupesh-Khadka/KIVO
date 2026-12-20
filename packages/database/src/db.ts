import "server-only";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./prisma/contract.d.ts";
import contractJson from "./prisma/contract.json" with { type: "json" };

const contract = contractFromJson<Contract>(contractJson);

function createClient() {
  const url = process.env["DATABASE_URL"];
  if (!url) {
    throw new Error("DATABASE_URL is not set.");
  }
  return postgres({ contract, url });
}

export type Db = ReturnType<typeof createClient>;

// One client per process. The client lives on globalThis so that dev hot
// reloads (which re-evaluate this module) reuse it instead of leaking pools.
const globalForDb = globalThis as typeof globalThis & { __kivoDb?: Db };

/**
 * Returns the shared database client, creating it on first use so importing
 * this module (e.g. during `next build`) never needs DATABASE_URL.
 */
export function getDb(): Db {
  if (globalForDb.__kivoDb) return globalForDb.__kivoDb;
  const client = createClient();
  globalForDb.__kivoDb = client;
  return client;
}
