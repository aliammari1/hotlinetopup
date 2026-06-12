<div align="center">

<!-- TODO: replace with the committed banner (assets/banner.svg → assets/banner.png, 1280×640). See BANNER.md. -->
<img src="assets/banner.svg" alt="HotlineTopUp" width="100%">

# HotlineTopUp

### Open-source recharge-card & customer-claims back-office for prepaid telecom

[![CI](https://github.com/aliammari1/hotlinetopup/actions/workflows/ci.yml/badge.svg)](https://github.com/aliammari1/hotlinetopup/actions/workflows/ci.yml)
[![CodeQL](https://github.com/aliammari1/hotlinetopup/actions/workflows/codeql.yml/badge.svg)](https://github.com/aliammari1/hotlinetopup/actions/workflows/codeql.yml)
[![codecov](https://codecov.io/gh/aliammari1/hotlinetopup/branch/main/graph/badge.svg)](https://codecov.io/gh/aliammari1/hotlinetopup)
[![License: Source-Available](https://img.shields.io/badge/License-Source--Available--1.0-orange?style=flat-square)](LICENSE.md)

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-5.19-2D3748?style=flat-square&logo=prisma)](https://prisma.io)
[![Bun](https://img.shields.io/badge/Bun-1.x-000000?style=flat-square&logo=bun)](https://bun.sh)

</div>

---

## What it is

HotlineTopUp is a **back-office web app** for telecom hotline / customer-service teams who handle
**prepaid recharge-card claims** (_réclamations_). An agent looks up a recharge card by serial number,
reviews its voucher status, and resolves the customer's claim — marking it **`Traite`** (resolved) or
**`NonTraite`** (held for review).

It is a focused internal tool, not a consumer product: secure staff login, a fast filterable data table
over users / cards / claims, Excel import-export, analytics charts, and — the differentiator — an
**AI claims-triage co-pilot** that scores voucher-fraud risk and pre-fills the suggested disposition.

> **Why it exists:** prepaid recharge disputes are high-volume and repetitive. Most claims are legitimate;
> a few are fraud (a voucher already consumed, an amount that doesn't match, a mismatched MSISDN). This app
> gives a small team one screen to work claims fast and an AI second opinion on the risky ones.

---

## Demo

> **Live demo:** _hosted on Cloudflare Pages_ — `https://hotlinetopup.pages.dev` (set after the first
> deploy; see [`wrangler.toml`](wrangler.toml) and the deploy workflow). It runs against a seeded,
> **read-only** Neon database behind Cloudflare Hyperdrive.

**Seeded read-only demo login:** matricule `10001` · password `password123`.
The demo has no `ANTHROPIC_API_KEY`, so the AI co-pilot returns its deterministic heuristic fallback
(clearly labelled in the UI) — the full Claude path runs locally / in your own deploy with a key set.

### Deploy your own

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/aliammari1/hotlinetopup)

```bash
# 1. Build the Next.js app for Cloudflare with OpenNext
bunx @opennextjs/cloudflare build

# 2. Create a Hyperdrive binding pointing at your Neon Postgres
wrangler hyperdrive create hotlinetopup-db \
  --connection-string="postgresql://USER:PASS@HOST.neon.tech/db?sslmode=require"
# paste the returned id into wrangler.toml ([[hyperdrive]].id)

# 3. (optional) Add the AI key as an encrypted secret to enable the live Claude co-pilot
wrangler pages secret put ANTHROPIC_API_KEY

# 4. Deploy
wrangler pages deploy
```

See **[Engineering decisions](#engineering-decisions)** for why this is Hyperdrive → Neon (Postgres)
rather than D1.

---

## Features (what the code actually does)

- **Lucia authentication** — session-based staff login with Argon2 password hashing, origin-checked
  middleware, admin vs client roles.
- **Recharge-card & claims management** — server-rendered dashboard with a TanStack data table
  (server-side pagination, faceted filtering, sorting) over Users, Cartes de recharge, and Réclamations.
- **AI claims-triage / voucher-fraud co-pilot** — a **"Suggest with AI"** button in the reclamation
  update sheet sends the claim + its linked voucher to Claude (`claude-haiku-4-5`) via forced tool-use
  and returns `{risk_score, suggested_resultat, reason}`. The suggested disposition pre-fills the
  `ResultatRechargeEnum` field (the agent still confirms before saving); the risk score and reason are
  surfaced inline. Degrades to a deterministic heuristic when no API key is set, so it works everywhere.
- **Excel import / export** — bulk import and export of any model via ExcelJS / fast-csv.
- **Analytics** — Recharts visualisations of claim volume over time.
- **OpenAPI reference** — the 5 internal route handlers are documented from their Zod schemas
  (`@asteasolutions/zod-to-openapi`) and served as an interactive Scalar page at **`/api-docs`**
  (spec at `/api/openapi`).

> This README only lists features that exist in the codebase. (Earlier drafts advertised PWA/offline,
> multi-operator support, WebSockets, billing, and a Lighthouse 95+ score — none of that is implemented,
> so it's been removed.)

---

## Tech stack

| Area         | Choice                                                       |
| ------------ | ------------------------------------------------------------ |
| Framework    | Next.js 14 (App Router, RSC)                                 |
| Language     | TypeScript 5                                                 |
| Database     | PostgreSQL via Prisma 5                                      |
| Auth         | Lucia 3 + `@node-rs/argon2`                                  |
| UI           | Tailwind CSS + Radix UI / shadcn-style components            |
| Tables       | TanStack Table                                               |
| Validation   | Zod (shared by forms, routes, and the OpenAPI spec)          |
| AI           | Anthropic Messages API (`claude-haiku-4-5`)                  |
| Runtime / PM | Bun                                                          |
| Tests        | Vitest (unit + mocked-Prisma route tests) + Playwright (e2e) |
| Hosting      | Cloudflare Pages via OpenNext + Hyperdrive → Neon            |

---

## Quick start

Prerequisites: **Bun ≥ 1.0** and a **PostgreSQL** database.

```bash
git clone https://github.com/aliammari1/hotlinetopup.git
cd hotlinetopup

bun install

# Configure your DB (and optionally the AI key)
cp .env.example .env
# edit .env — set DATABASE_PRISMA_URL (and ANTHROPIC_API_KEY for the AI co-pilot)

# Apply migrations and seed demo data (admin@ / client@ users, cards, a claim)
bun run db:migrate:deploy
bun run db:seed:ci      # small demo seed — or `bun run db:seed` for the large faker seed

bun run dev             # http://localhost:3000
```

**Seeded demo login:** matricule `10001`, password `password123` (admin).

### Common scripts

| Script                                     | Does                                           |
| ------------------------------------------ | ---------------------------------------------- |
| `bun run dev` / `build` / `start`          | Next.js dev / production build / serve         |
| `bun run lint` / `typecheck`               | ESLint / `tsc --noEmit`                        |
| `bun run test` / `test:coverage`           | Vitest (80% coverage thresholds)               |
| `bun run test:e2e`                         | Playwright e2e                                 |
| `bun run openapi:generate`                 | Regenerate `openapi.json` from the Zod schemas |
| `bun run db:migrate:deploy` / `db:seed:ci` | Apply migrations / seed demo data              |

---

## Architecture

```
src/
├── app/
│   ├── (client)/          # client-facing routes
│   ├── dashboard/         # staff back-office (users, cards, reclamations, settings)
│   ├── login/             # Lucia login
│   ├── api/               # 5 route handlers + /api/openapi
│   └── api-docs/          # Scalar OpenAPI reference page
├── actions/
│   ├── auth-action.ts     # Lucia login / session / logout
│   └── ai/triage-action.ts# AI claims-triage server action
├── lib/
│   ├── auth.ts            # Lucia config
│   ├── prisma.ts          # Prisma singleton
│   ├── zod.ts             # shared Zod schemas (forms + routes + OpenAPI)
│   ├── ai/triage.ts       # Claude voucher-fraud co-pilot
│   └── openapi.ts         # Zod → OpenAPI document
├── components/            # data-table + shadcn-style UI
└── middleware.ts          # origin-check for mutating requests
```

Data model (Prisma): `User` ↔ `Reclamation` ↔ `Carterecharge`, with `Session` for Lucia and a
`ResultatRechargeEnum (Traite | NonTraite)`.

---

## Engineering decisions

- **Source-available, not MIT.** This is a real product; the license keeps commercial use gated while
  remaining readable/runnable. A valid `LicenseRef-Source-Available-1.0` SPDX id is declared so tooling
  recognises it. See [LICENSE.md](LICENSE.md).
- **Cloudflare Hyperdrive → Neon, not D1.** The schema uses Postgres-only features
  (`fullTextSearch`/`fullTextIndex`, `mode: "insensitive"` filters, `@db.VarChar`, existing Postgres
  migrations). Hyperdrive pools/caches the Neon connection at the edge with zero schema changes; D1 would
  force a lossy SQLite rewrite. See [`wrangler.toml`](wrangler.toml).
- **OpenAPI from Zod, not a separate spec.** The route handlers already validate with Zod, so the spec is
  generated from the same schemas — a single source of truth and a single Scalar page instead of a full
  docs platform for what is a small internal API.
- **AI fails open.** The triage co-pilot always falls back to a deterministic heuristic when there's no
  API key or the call fails, so CI, local dev, and the public demo never break.

---

## Testing & CI

- **Unit + route tests** (Vitest, mocked Prisma) — 80% line/branch/function/statement thresholds.
- **E2E** (Playwright) — Lucia login → dashboard → reclamation, against a Postgres 16 service container.
- **CI** runs lint, typecheck, the test suite (with a real Postgres service), Playwright, and the build;
  coverage uploads to Codecov.
- **Security**: CodeQL, gitleaks, Trivy (SHA-pinned), dependency-review. Dependencies via Renovate;
  releases via release-please; commits via commitlint + husky/lint-staged.

---

## Screenshots

<!-- TODO: refresh screenshots after the redesign. -->

![Dashboard](docs/screenshots/dashboard.png)
![Features](docs/screenshots/features.png)

---

## Project niche & where it fits

There are plenty of generic admin dashboards, but very few **open, runnable references for a prepaid
telecom claims back-office** — the recharge-card / voucher-fraud / _réclamation_ workflow. That niche
framing is the point:

- **Show HN / Product Hunt angle:** _"An open-source recharge-card & claims back-office for prepaid
  telecom — with an AI voucher-fraud triage co-pilot (Next.js 14, Prisma, Lucia, Cloudflare)."_
- **Topics:** `nextjs` · `prisma` · `lucia-auth` · `telecom` · `back-office` · `fraud-detection` ·
  `claims-management` · `cloudflare-pages` · `hyperdrive` · `anthropic` · `bun` · `typescript`.
- **Self-hosting / awesome lists:** a fit for _awesome-nextjs_ (App Router + RSC + server actions
  reference) and _awesome-selfhosted_ (self-hostable internal tool with its own source-available
  license, Docker-free Bun/Postgres setup, and a one-click Cloudflare deploy).

---

## License

[Source-Available License 1.0](LICENSE.md) — free for personal, educational, research, non-profit, and
security-research use. **Commercial use requires a license** — contact
[ammari.ali.0001@gmail.com](mailto:ammari.ali.0001@gmail.com). Not an OSI-approved open-source license.

## Author

**Ali Ammari** — [@aliammari1](https://github.com/aliammari1)

<div align="center">

Built in Tunisia 🇹🇳

</div>
