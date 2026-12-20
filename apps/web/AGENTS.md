<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## KIVO Web App Conventions

Follow the monorepo rules in [`../../AGENTS.md`](../../AGENTS.md), [`../../PRD.md`](../../PRD.md), and [`../../TECH-STACK.md`](../../TECH-STACK.md).

- **Routing & rendering**: Next.js 16 App Router directly under `app/` (no `src/`). Default to Server Components; use Client Components only for interactivity.
- **Data layer**: Implement `@kivo/shared` oRPC v2 contracts here (`/rpc` and `/api`). Prefetch on the server via direct server-side procedure calls into TanStack Query `HydrationBoundary`; mutate and subscribe on the client via `@orpc/tanstack-query`. Do not use server actions.
- **UI & forms**: Tailwind CSS + shadcn/ui for both dashboard and widget UI. Validate dashboard forms with React Hook Form + Zod schemas from `@kivo/shared`. Render chat Markdown with `streamdown`.
- **Widget & embed**: Serve the widget iframe as a Next.js route protected by per-workspace `frame-ancestors` CSP. Keep the embed loader minimal and bundle it via `esbuild` to `public/embed.js` (git-ignored).
- **Async agent pipeline**: Persist visitor messages and return immediately; run classification, embedding, retrieval, and streamed answering in Next.js `after()`.
