# KIVO

Intercom-style live chat and AI customer support application, structured as a `pnpm` workspace monorepo.

## Repository Structure

```
kivo/
├── apps/
│   ├── web/         # @kivo/web — Next.js 16 dashboard, widget route, and oRPC API
│   ├── widget/      # @kivo/widget — Embeddable customer chat widget and loader
│   └── realtime/    # @kivo/realtime-service — Cloudflare PartyServer WebSocket rooms
├── packages/
│   ├── shared/      # @kivo/shared — Shared types, Zod schemas, constants, utilities
│   ├── ai/          # @kivo/ai — Server-only Neon AI Gateway and agent utilities
│   ├── database/    # @kivo/database — Server-only Prisma 8 schema and tenant-scoped queries
│   ├── realtime/    # @kivo/realtime — Shared PartySocket utilities and event contracts
│   └── config/      # @kivo/config — Shared TypeScript and ESLint configurations
└── docs/            # Additional project documentation (see root PRD.md & TECH-STACK.md)
```

## Requirements

- **Node.js** `>= 24`
- **pnpm** `11.x`

## Scripts

```bash
pnpm dev           # Start the Next.js web app (http://localhost:3000)
pnpm build         # Build all workspace packages with a build script
pnpm typecheck     # Typecheck all apps and packages
pnpm lint          # Lint the entire monorepo
pnpm format        # Format with Prettier
pnpm clean         # Clean build artifacts across workspaces
```
