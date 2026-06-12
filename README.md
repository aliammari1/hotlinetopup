<div align="center">

<!-- TODO: replace with the committed banner (assets/banner.svg → assets/banner.png, 1280×640). See BANNER.md. -->
<img src="assets/banner.svg" alt="HotlineTopUp" width="100%">

# HotlineTopUp

### Open-source telecom recharge-card & claims (réclamations) back-office — a self-hostable alternative to Reloadly / Ding-style dashboards

> Production-ready **Next.js 14 + Prisma + Lucia + Bun** SaaS starter, with an AI voucher-fraud triage co-pilot. Self-host it, fork it, or use it as a template.

[![CI](https://github.com/aliammari1/hotlinetopup/actions/workflows/ci.yml/badge.svg)](https://github.com/aliammari1/hotlinetopup/actions/workflows/ci.yml)
[![CodeQL](https://github.com/aliammari1/hotlinetopup/actions/workflows/codeql.yml/badge.svg)](https://github.com/aliammari1/hotlinetopup/actions/workflows/codeql.yml)
[![codecov](https://codecov.io/gh/aliammari1/hotlinetopup/branch/main/graph/badge.svg)](https://codecov.io/gh/aliammari1/hotlinetopup)
[![License: Source-Available](https://img.shields.io/badge/License-Source--Available--1.0-orange?style=flat-square)](LICENSE.md)

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-5.19-2D3748?style=flat-square&logo=prisma)](https://prisma.io)
[![Bun](https://img.shields.io/badge/Bun-1.x-000000?style=flat-square&logo=bun)](https://bun.sh)

<br/>

[**▶ Live demo**](https://hotlinetopup.pages.dev) · [**Interactive API playground (/api-docs)**](https://hotlinetopup.pages.dev/api-docs) · [**Use this template**](https://github.com/aliammari1/hotlinetopup/generate) · [**⭐ Star this repo**](https://github.com/aliammari1/hotlinetopup)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/aliammari1/hotlinetopup)

<!-- TODO: add docs/screenshots/ai-triage.gif — a short loop of the "Suggest with AI" triage button filling the disposition + risk score. See BANNER.md. -->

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

## How it compares

Commercial recharge/airtime platforms (Reloadly, Ding, and similar) bundle a hosted dashboard you rent
per seat and per transaction, with your claims data living on their servers. HotlineTopUp is the
**self-hostable, source-available back-office layer** for that workflow — you own the data and the deploy.

| | **HotlineTopUp** | Reloadly / Ding-style dashboards |
| --- | --- | --- |
| Pricing | **$0 — self-host** (source-available) | per-seat / per-transaction SaaS |
| Hosting | **Your infra** (Cloudflare + Neon, or any Node/Postgres host) | Vendor-hosted only |
| Data ownership | **Your Postgres** | Vendor's servers |
| Claims / réclamation workflow | **Built-in** (Traité / NonTraité dispositions) | Varies / add-on |
| AI voucher-fraud triage | **Built-in, BYOK** (Anthropic) | Proprietary / none |
| Source code | **Readable & runnable** | Closed |
| Use as a starter | **Template repo** + one-click deploy | n/a |

> Not a recharge *gateway* — it doesn't sell airtime. It's the **claims / back-office** layer most
> teams end up building around one. Bring your own carrier/recharge integration.

---

## Use this as a template

HotlineTopUp doubles as a **production-ready Next.js 14 + Prisma + Lucia SaaS starter** — session auth,
RSC + server actions, a server-side-paginated TanStack data table, Zod-driven forms **and** OpenAPI, an
AI feature wired end-to-end (with a no-key fallback), plus the full tooling baseline below. Strip the
telecom domain and you have a clean internal-tool starter.

- **[Use this template ▸](https://github.com/aliammari1/hotlinetopup/generate)** (GitHub template repo) or fork.
- **One-click deploy:** the *Deploy to Cloudflare* button below.
- **Clone & run:** `cp .env.example .env` → set `DATABASE_PRISMA_URL` → `bun install && bun run db:migrate:deploy && bun run db:seed:ci && bun run dev`. The app runs with **zero extra services**; the AI co-pilot and Sentry are optional and degrade to no-ops without keys.

---

## Demo

> **Live demo:** _hosted on Cloudflare Pages_ — `https://hotlinetopup.pages.dev` (set after the first
> deploy; see [`wrangler.toml`](wrangler.toml) and the deploy workflow). It runs against a seeded,
> **read-only** Neon database behind Cloudflare Hyperdrive.

**Seeded read-only demo login:** matricule `10001` · password `password123`.
The demo has no `ANTHROPIC_API_KEY`, so the AI co-pilot returns its deterministic heuristic fallback
(clearly labelled in the UI) — the full Claude path runs locally / in your own deploy with a key set.

> **Try the API without logging in:** the **interactive Scalar playground** at
> **[`/api-docs`](https://hotlinetopup.pages.dev/api-docs)** lets you explore and call the documented
> route handlers live (spec generated from the same Zod schemas the routes validate with).

### The AI "Suggest with AI" triage

<!-- TODO: docs/screenshots/ai-triage.gif — record the reclamation update sheet: click "Suggest with AI",
     watch the risk score + reason appear and the disposition pre-fill. See BANNER.md. -->

![AI claims-triage co-pilot](docs/screenshots/ai-triage.gif)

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
| Observability| Sentry + OpenTelemetry (no-op without DSN) · pino logs       |
| Hardening    | Nonce CSP + HSTS · per-route rate limit + idempotency        |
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
- **Lucia v3 is deprecated upstream.** It's stable and pinned for now; migrating to Oslo + Arctic
  building blocks (and adding passkeys/WebAuthn) is tracked as a roadmap item in
  [`GROWTH.md`](GROWTH.md) rather than rushed.

---

## Production hardening

- **Observability** — [Sentry](https://sentry.io) (`@sentry/nextjs`) for error tracking + OpenTelemetry
  traces on server, edge, and client. All Sentry init is a **no-op without a DSN**, so dev/CI/the demo
  stay clean. See `.env.example` for the keys.
- **Structured logging** — [pino](https://getpino.io) JSON logs (`src/lib/logger.ts`) replace
  `console.*` and swallowed `catch` blocks, so failures are observable and trace-correlatable.
- **Rate limiting + idempotency** — `src/lib/rate-limit.ts` throttles login (anti-brute-force), the paid
  AI triage action, and mutating API writes, and supports an `Idempotency-Key` so retries don't
  double-write or double-bill the AI. Dependency-free (in-process) so it works self-hosted with no Redis;
  swap the store for a distributed backend when you scale out.
- **Security headers** — nonce-based **CSP** (`strict-dynamic`, no `unsafe-inline`/`unsafe-eval` in prod;
  set per request in `src/middleware.ts`) plus **HSTS**, **Referrer-Policy**, **Permissions-Policy**, and
  the X-* hardening in `next.config.mjs`.

---

## Testing & CI

- **Unit + route tests** (Vitest, mocked Prisma) — 80% line/branch/function/statement thresholds,
  **enforced** as a CI gate (covers rate-limiting/idempotency, the AI triage, routes, and middleware).
- **E2E** (Playwright) — Lucia login → dashboard → reclamation, against a Postgres 16 service container.
- **CI** runs lint, typecheck, the test suite (with a real Postgres service), Playwright, and the build;
  coverage uploads to Codecov.
- **Security**: CodeQL, gitleaks, Trivy (SHA-pinned), dependency-review. Dependencies via **Renovate**
  (`renovate.json`); releases via release-please; commits via commitlint + husky/lint-staged.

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
- **Topics:** `nextjs` · `prisma` · `saas` · `telecom` · `self-hosted` · `open-source-alternative` ·
  `saas-starter` · `lucia-auth` · `back-office` · `fraud-detection` · `claims-management` ·
  `cloudflare-pages` · `anthropic` · `bun` · `typescript`.
- **Self-hosting / awesome lists:** a fit for _awesome-nextjs_ (App Router + RSC + server actions
  reference) and _awesome-selfhosted_ (self-hostable internal tool with its own source-available
  license, Docker-free Bun/Postgres setup, and a one-click Cloudflare deploy).

---

## License

[Source-Available License 1.0](LICENSE.md) — free for personal, educational, research, non-profit, and
security-research use. **Commercial use requires a license** — contact
[ammari.ali.0001@gmail.com](mailto:ammari.ali.0001@gmail.com). Not an OSI-approved open-source license.

## Related projects

Part of a wider set of open-source, self-hostable tools by [@aliammari1](https://github.com/aliammari1):

- **[JobPrep](https://github.com/aliammari1/JobPrep)** — open-source, BYOK AI interview-prep platform (self-host alternative to Final Round AI).
- **[github-traffic-analytics](https://github.com/aliammari1/github-traffic-analytics)** — self-hosted GitHub repo analytics; keep traffic/clones past GitHub's 14-day window.
- **[readrealm](https://github.com/aliammari1/readrealm)** — open-source AI book-chat (one backend → web + mobile).
- **[WeDrive](https://github.com/aliammari1/WeDrive)** — open-source carpooling (BlaBlaCar-style).
- **[awesome-ai-tools](https://github.com/aliammari1/awesome-ai-tools)** — a curated, weekly-updated index of AI tools.

> More at the [profile hub →](https://github.com/aliammari1).

---

## Author

**Ali Ammari** — [@aliammari1](https://github.com/aliammari1)

<div align="center">

Built in Tunisia 🇹🇳

</div>
