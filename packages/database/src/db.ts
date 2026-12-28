import "server-only";
import net from "node:net";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./prisma/contract.d.ts";
import contractJson from "./prisma/contract.json" with { type: "json" };

const contract = contractFromJson<Contract>(contractJson);

// The database is far away (~280 ms round trip). Node tries each DNS address
// for only 250 ms before moving to the next one, so every new connection
// wasted ~1.25 s cycling through them. Give each try 500 ms instead. This is
// process-wide, so the Neon Auth fetches benefit too.
net.setDefaultAutoSelectFamilyAttemptTimeout(500);

// Opening a connection costs ~2 s (TCP + TLS + auth over that distance), so
// keep idle ones for 4 minutes instead of pg's 30 s default; still under
// Neon's 5-minute scale-to-zero so the pool lets go before compute suspends.
const POOL_IDLE_TIMEOUT_MS = 4 * 60 * 1000;

function createClient() {
  const url = process.env["DATABASE_URL"];
  if (!url) {
    throw new Error("DATABASE_URL is not set.");
  }
  return postgres({
    contract,
    url,
    poolOptions: { idleTimeoutMillis: POOL_IDLE_TIMEOUT_MS },
  });
}

export type Db = ReturnType<typeof createClient>;

// One client per process. The client lives on globalThis so that dev hot
// reloads (which re-evaluate this module) reuse it instead of leaking pools.
// After a contract change the old client doesn't know the new models, so it is
// replaced; otherwise the dev server would need a restart after a migration.
const contractHash = contractJson.storage.storageHash;
const globalForDb = globalThis as typeof globalThis & {
  __kivoDb?: { client: Db; contractHash: string };
};

/**
 * Returns the shared database client, creating it on first use so importing
 * this module (e.g. during `next build`) never needs DATABASE_URL.
 */
export function getDb(): Db {
  const current = globalForDb.__kivoDb;
  if (current?.contractHash === contractHash) return current.client;
  // An idle old pool closes its connections by itself (POOL_IDLE_TIMEOUT_MS).
  const client = createClient();
  globalForDb.__kivoDb = { client, contractHash };
  return client;
}
