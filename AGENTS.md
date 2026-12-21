# KIVO — Agent Guide

## Sources of Truth

Read the relevant document before making changes — do not rely on memory:

- [`PRD.md`](./PRD.md) — **Product behavior**: user flows (knowledge ingest, visitor Q&A, handoff), conversation state rules, functional requirements, safety limits, and manual test checklist (§9). Read before building or changing any feature, UI behavior, or agent prompt.
- [`TECH-STACK.md`](./TECH-STACK.md) — **Implementation authority**: pinned libraries, API/auth/DB/AI/realtime/storage architecture, model settings, and documentation links (§14). Read before installing dependencies or writing backend, AI, database, realtime, or storage code. Wins over `PRD.md` on implementation details.
- [`docs/design.md`](./docs/design.md) — **Design system**: colors (five-color blue palette), fonts, surfaces, components, responsive rules, and motion. Read before building or restyling any UI.
- [`Architecture_Setup.md`](./Architecture_Setup.md) — **Monorepo boundaries**: workspace layout, `@kivo/*` package ownership, and dependency rules. Read before adding packages or moving code across workspaces.

## Workspace Boundaries

- Install packages in the workspace that directly imports them; keep root `package.json` for repo-wide dev tooling and `pnpm-workspace.yaml` for shared catalogs. Link internal packages with `workspace:*`.
- Enforce strict server/browser separation: `@kivo/database` is server-only and must never be imported in browser bundles or Client Components.
- Keep the `@kivo/*` dependency graph acyclic.

## Architectural Invariants

- **Tenant isolation**: Pass `workspaceId` from trusted server context (`ownerProcedure` Neon Auth session or `visitorProcedure` verified JWT) into every `@kivo/database` read/write — never trust a client-supplied `workspaceId`. Filter vector search by `workspaceId` before ranking. All DB access is server-side via Prisma 8 (no RLS, no Neon Data API).
- **Contract-first API**: Define oRPC v2 contracts and Zod schemas in `@kivo/shared`, implement in `apps/web`, and serve them at `/rpc` (`RPCHandler`). Route all reads and writes through oRPC procedures with TanStack Query SSR hydration — do not use Next.js server actions.
- **Conversation states**: Single field (`ai` | `waiting` | `human` | `closed`). An owner reply in `ai` or `waiting` transitions to `human`; the agent only replies in `ai`. The agent is active iff the workspace has at least one `ready` knowledge source.

## Bleeding-Edge Dependencies (Check Docs First)

Training data is stale for these — consult `TECH-STACK.md` §14 before writing code:

- **Next.js 16**: App Router (no `src/`), `after()`, local docs in `apps/web/node_modules/next/dist/docs/`.
- **oRPC v2 beta**: Pinned exact `2.0.0-beta.x` (`orpc.dev`, not v1).
- **Prisma 8 RC**: contract-first ORM (`packages/database/src/prisma/schema/*.prisma`, one file per domain, each starting with `// use prisma-8` → `contract.json`; requires Node 24+).
- **Neon Platform**: Neon Auth (Managed Better Auth).

## Verification Gate

v1 has no automated test suite; end-to-end types and lint are the primary correctness signal (acceptance uses `PRD.md` §9). Before finishing any change, run and pass:

```bash
pnpm typecheck && pnpm lint && pnpm format:check
```
