# KIVO

Intercom-style live chat and AI customer support application, structured as a `pnpm` workspace monorepo.

## Repository Structure

```
kivo/
├── apps/
│   ├── web/         # @kivo/web — Next.js 16 app: auth, onboarding, home, inbox, oRPC API (/rpc)
│   └── realtime/    # @kivo/realtime-server — PartyServer Worker that pushes inbox updates
├── packages/
│   ├── shared/      # @kivo/shared — oRPC contract and Zod schemas (auth, workspace, widget, conversations)
│   ├── database/    # @kivo/database — Server-only Prisma 8 schema and queries
│   └── config/      # @kivo/config — Shared TypeScript and ESLint configurations
└── docs/            # Additional project documentation (PRD.md, TECH-STACK.md, design.md)
```

## Requirements

- **Node.js** `>= 24`
- **pnpm** `11.x`

## Setup

1. `pnpm install`
2. Copy `apps/web/.env.example` to `apps/web/.env.local` and fill it in from the Neon `Development` branch.
3. Copy `apps/realtime/.dev.vars.example` to `apps/realtime/.dev.vars`, with the same two secrets as `.env.local`.
4. `pnpm --filter @kivo/database db:migrate`
5. `pnpm --filter @kivo/web storage:cors` lets the browser upload avatars to the `profile-images` bucket.

## Scripts

```bash
pnpm dev           # Start the web app (http://localhost:3000) and the realtime server (port 1999)
pnpm build         # Build all workspace packages with a build script
pnpm typecheck     # Typecheck all apps and packages
pnpm lint          # Lint the entire monorepo
pnpm format        # Format with Prettier
pnpm clean         # Clean build artifacts across workspaces
```

To try the widget, run `pnpm dev`, copy the snippet from Home and paste it into a page served from your computer. `localhost` and `127.0.0.1` need no allowed domain in development. A page opened as a file (`file://`) can't load the widget. After editing `apps/web/embed/`, run `pnpm --filter @kivo/web build:embed`.
