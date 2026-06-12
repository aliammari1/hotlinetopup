# Contributing to HotlineTopUp

Thanks for your interest! HotlineTopUp is a **Next.js 14 (App Router) + Prisma +
Lucia + Tailwind** back-office for prepaid recharge-card claims. The toolchain is
**Bun**-first. This guide reflects how the project is actually built and tested.

> **License note:** this project is **source-available** (not OSI open source) —
> see [LICENSE.md](LICENSE.md). Contributions are welcome under the same license;
> by submitting a PR you agree your contribution is licensed on those terms.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Development environment](#development-environment)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Making changes](#making-changes)
- [Submitting changes](#submitting-changes)

## Code of Conduct

This project adheres to the [Code of Conduct](CODE_OF_CONDUCT.md). By
participating you are expected to uphold it.

## Development environment

### Prerequisites

- **Bun ≥ 1.0** (package manager + runtime — see [bun.sh](https://bun.sh))
- A **PostgreSQL** database (local Docker, Neon, etc.)
- Optional: an **`ANTHROPIC_API_KEY`** for the live AI claims-triage co-pilot
  (without it the co-pilot uses a deterministic heuristic fallback)

### Setup

```bash
# Fork + clone your fork
git clone https://github.com/YOUR-USERNAME/hotlinetopup.git
cd hotlinetopup

# Install dependencies (also runs `prisma generate` via postinstall)
bun install

# Configure environment
cp .env.example .env
# edit .env — set DATABASE_PRISMA_URL (and ANTHROPIC_API_KEY for the AI co-pilot)

# Apply migrations + seed a small demo dataset
bun run db:migrate:deploy
bun run db:seed:ci      # or `bun run db:seed` for the large faker seed

# Start the dev server
bun run dev             # http://localhost:3000
```

Seeded demo login: matricule `10001`, password `password123` (admin).

## Scripts

| Script                           | Description                                    |
| -------------------------------- | ---------------------------------------------- |
| `bun run dev`                    | Start the Next.js dev server                   |
| `bun run build` / `start`        | Production build / serve                       |
| `bun run lint` / `lint:fix`      | ESLint (Next core-web-vitals config)           |
| `bun run typecheck`              | `tsc --noEmit`                                 |
| `bun run prettier`               | Format with Prettier                           |
| `bun run test`                   | Vitest (unit + mocked-Prisma route tests)      |
| `bun run test:coverage`          | Vitest with 80% coverage thresholds            |
| `bun run test:e2e`               | Playwright end-to-end tests                    |
| `bun run openapi:generate`       | Regenerate `openapi.json` from the Zod schemas |
| `bun run db:migrate` / `:deploy` | Prisma migrate dev / deploy                    |
| `bun run db:seed` / `:seed:ci`   | Seed full faker data / small CI demo data      |
| `bun run db:studio`              | Open Prisma Studio                             |

## Project structure

```
src/
├── app/            # App Router — (client) routes, dashboard, login, api, api-docs
├── actions/        # Server actions (auth, AI triage, charts, CRUD)
├── components/     # data-table + shadcn-style UI
├── lib/            # auth (Lucia), prisma, zod schemas, ai/triage, openapi
├── hooks/          # custom React hooks
├── types/          # shared TypeScript types
├── constants/      # column/model metadata
└── middleware.ts   # origin-check for mutating requests
```

## Making changes

### Code style

- **TypeScript** strict mode — keep everything typed.
- **ESLint** + **Prettier** — run `bun run lint` and `bun run prettier` before
  committing. Husky + lint-staged enforce this on commit.
- **Tailwind** utility classes; follow the existing Radix / shadcn component
  patterns.

### Validation & API

Forms, route handlers, and the OpenAPI spec all share the Zod schemas in
`src/lib/zod.ts`. If you change a schema, run `bun run openapi:generate` so
`openapi.json` (served via Scalar at `/api-docs`) stays in sync.

### Auth (Lucia)

Auth is session-based via **Lucia 3** with the Prisma adapter and Argon2 hashing
(`src/lib/auth.ts`, `src/actions/auth-action.ts`). Mutating requests are
origin-checked in `src/middleware.ts`.

### Database changes (Prisma)

1. Edit `prisma/schema.prisma`.
2. Run `bun run db:migrate` to create a migration.
3. Run `bun run db:generate` to refresh the client.
4. Commit the generated migration file with your PR.

### Commit messages

We follow [Conventional Commits](https://www.conventionalcommits.org/) (enforced
by commitlint). Releases are automated via release-please.

```
feat(triage): wire AI suggestion into the reclamation update sheet

Closes #42
```

## Submitting changes

1. Make sure `bun run lint`, `bun run typecheck`, and `bun run test` pass.
2. Format with `bun run prettier`.
3. Update docs / the OpenAPI spec if relevant.
4. Push your branch and open a PR against `main`.

### PR checklist

- [ ] `lint`, `typecheck`, and `test` pass locally
- [ ] OpenAPI regenerated if Zod schemas changed
- [ ] Migration committed if the schema changed
- [ ] No stray `console.log` / debug code
- [ ] Existing functionality intact

## Questions?

Open a [Discussion](https://github.com/aliammari1/hotlinetopup/discussions) or
email [ammari.ali.0001@gmail.com](mailto:ammari.ali.0001@gmail.com).

Thanks for contributing!
