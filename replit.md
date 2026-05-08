# PayGateway

A crypto payment commission platform that lets merchants connect their NOWPayments API keys to accept payments, while the admin controls the platform commission rate.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/pay-gateway run dev` — run the frontend (port 23161)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind v4 + shadcn/ui
- Auth: Clerk (Replit-managed)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/db/src/schema/` — Drizzle DB schema (merchants, transactions, commissionSettings)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/pay-gateway/src/` — React frontend
- `lib/api-client-react/src/generated/` — Generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — Generated Zod schemas (do not edit)

## Architecture decisions

- OpenAPI-first: all API contracts defined in `lib/api-spec/openapi.yaml`, codegen produces typed hooks and Zod validators.
- Clerk auth: all protected routes use `getAuth(req)` on the server, `<Show when="signed-in">` on the client.
- Admin access: controlled by `isAdmin` boolean on the merchants table. Set manually via DB.
- Commission: stored in `commission_settings` table (single row), seeded at 2.5%. Admin can update via UI.
- NOWPayments integration: merchants add their own API key, the platform verifies it, then creates invoices for `netAmountUsd` (= amount - commission).

## Product

- **Merchants**: Register, add NOWPayments API key, verify it, create crypto payment links, view transaction history and stats.
- **Admin**: Set platform commission rate, view all merchants, all transactions, and platform-wide revenue stats.
- **Payments**: Each payment subtracts the commission from the merchant's invoice amount before calling NOWPayments API.

## User preferences

- Arabic-speaking user (interface built in English as requested)
- NOWPayments as the crypto payment processor

## Gotchas

- To make a user admin: `UPDATE merchants SET is_admin = true WHERE clerk_user_id = '<clerk_user_id>';`
- Commission settings row is auto-created at 2.5% on first API call if missing.
- `lib/api-zod/src/index.ts` manually exports only non-conflicting types from the types barrel to avoid TS2308 duplicate export errors.
- After each OpenAPI spec change, run codegen before using updated types.
- `tailwindcss({ optimize: false })` in vite.config.ts is required to prevent Clerk CSS layer ordering issues in prod builds.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
