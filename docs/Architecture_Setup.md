# KIVO --- Monorepo Architecture Setup

## Task

Set up the initial folder structure for **KIVO**, an Intercom-style
customer support application, using a pnpm workspace monorepo.

## Before Making Changes

1.  Inspect the existing repository.
2.  Read `TECH-STACK.md` and `CONTEXT.md`.
3.  Follow the documented technology stack as the source of truth.
4.  Preserve existing files and configurations wherever possible.
5.  Do not introduce alternative technologies or unnecessary
    dependencies.

## 1. Target Folder Structure

Create the following structure:

``` text
kivo/
├── apps/
│   ├── web/                    # Next.js dashboard and API
│   ├── widget/                 # Embeddable customer chat widget
│   └── realtime/               # PartyServer realtime service
│
├── packages/
│   ├── shared/                 # Shared types, schemas, constants, utilities
│   ├── ai/                     # Shared AI integration and orchestration
│   ├── database/               # Database schema, connection and queries
│   ├── realtime/               # Shared realtime client/server utilities
│   └── config/                 # Shared TypeScript and lint configurations
│
├── docs/
│
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── tsconfig.json
├── .gitignore
├── .prettierrc
└── README.md
```

## 2. Root Configuration

Configure the root `package.json` to:

-   Mark the repository as private.
-   Configure pnpm as the package manager.
-   Define Node.js version requirements based on `TECH-STACK.md`.
-   Provide shared scripts for development, build, lint, typecheck,
    formatting, and cleaning.
-   Keep application-specific dependencies out of the root.
-   Install only genuinely root-level development tools at the root.

Configure `pnpm-workspace.yaml`:

``` yaml
packages:
  - "apps/*"
  - "packages/*"
```

## 3. Application Responsibilities

### `apps/web`

The main Next.js application.

Responsibilities:

-   Owner authentication and dashboard.
-   Knowledge base management.
-   Conversation inbox.
-   Widget configuration.
-   API routes and AI orchestration.

### `apps/widget`

The embeddable visitor-facing chat widget.

Responsibilities:

-   Chat interface.
-   Visitor identification.
-   Message sending and receiving.
-   Image attachments.
-   Streaming AI responses.
-   Responsive iframe interface.

### `apps/realtime`

The PartyServer realtime service.

Responsibilities:

-   Conversation WebSocket rooms.
-   Workspace inbox rooms.
-   Real-time message broadcasting.
-   Presence and typing indicators.
-   Reconnection support.

Follow the Cloudflare PartyServer and PartySocket documentation
specified in `TECH-STACK.md`.

## 4. Shared Package Responsibilities

### `packages/shared`

Contains:

-   Shared TypeScript types.
-   Zod validation schemas.
-   Constants and enums.
-   Common utilities.
-   Conversation states and message types.

### `packages/ai`

Contains:

-   Neon AI Gateway integration.
-   Classification utilities.
-   Answer generation utilities.
-   Suggested question generation.
-   Shared AI prompts and model configuration.

**Important:** Keep AI functionality server-side. Never expose AI
credentials to browser applications.

### `packages/database`

Contains:

-   Database connection.
-   Database schema.
-   Migrations, where appropriate.
-   Reusable database queries.
-   Tenant-scoped data access utilities.

Enforce workspace isolation in all database access.

### `packages/realtime`

Contains:

-   Shared PartySocket client utilities.
-   Realtime event types.
-   Message event schemas.
-   Shared event contracts.

Keep PartyServer deployment logic inside `apps/realtime`.

### `packages/config`

Contains reusable configurations:

-   TypeScript configuration.
-   ESLint configuration, if used.
-   Other shared development configurations.

## 5. Dependency Management Rules

Follow these rules strictly:

-   Use pnpm workspaces.
-   Internal packages must use the `@kivo/` namespace.
-   Applications should depend on internal packages using `workspace:*`.
-   Put dependencies in the package that directly imports and uses them.
-   Avoid duplicating business logic between applications.
-   Use peer dependencies for framework libraries such as React when
    creating reusable React component packages.
-   Do not create a generic dependency-dump package.
-   Use compatible dependency versions across the monorepo.
-   Keep browser-only and server-only dependencies separated.
-   Avoid circular dependencies between workspace packages.

## 6. Package Naming

Use these package names:

  Directory             Package name
  --------------------- ------------------
  `packages/shared`     `@kivo/shared`
  `packages/ai`         `@kivo/ai`
  `packages/database`   `@kivo/database`
  `packages/realtime`   `@kivo/realtime`
  `packages/config`     `@kivo/config`

Use appropriate `package.json` files for every application and internal
package.

## 7. Important Implementation Constraints

-   Do not implement actual KIVO features yet.
-   Do not generate unnecessary boilerplate.
-   Do not install arbitrary dependencies.
-   Do not modify existing technology choices.
-   Do not create duplicate database or AI clients.
-   Do not put secrets or environment variables in shared
    browser-accessible packages.
-   Do not put all dependencies in the root `package.json`.
-   Make sure every workspace package has a valid `package.json`.
-   Ensure TypeScript path resolution and workspace imports are
    configured correctly.

## 8. Verification

After creating the structure:

1.  Run `pnpm install`.
2.  Verify pnpm recognizes all workspaces.
3.  Verify workspace package imports resolve.
4.  Run available typecheck and lint scripts.
5.  Verify there are no circular package dependencies.
6.  Report the final folder structure.
7.  Explain where future dependencies should be installed.

If a verification step cannot run because of missing credentials,
environment configuration, or unavailable services, report it rather
than claiming success.

## Expected Result

A clean, maintainable KIVO monorepo foundation ready for implementation
of **Milestone 1 of the PRD**.

The implementation must respect `TECH-STACK.md` and `CONTEXT.md` as the
project's sources of truth.
