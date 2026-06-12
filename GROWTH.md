# Growth & distribution kit — HotlineTopUp

Ready-to-paste copy for repositioning, discovery (SEO/topics), launch posts, and
awesome-list submissions, plus the project roadmap/backlog. This is the
distribution counterpart to the code: the repo is "useful"; this file makes it
**discoverable + shareable**. Nothing here is auto-posted — copy what you need.

> One-line positioning (use everywhere):
> **Open-source telecom recharge-card & claims (réclamations) back-office — a
> self-hostable alternative to Reloadly / Ding-style dashboards.**

---

## GitHub repo metadata

### About (repo description, ≤ 350 chars)

> Open-source telecom recharge-card & claims back-office — self-hostable
> alternative to Reloadly/Ding dashboards. Next.js 14 + Prisma + Lucia + Bun SaaS
> starter with an AI voucher-fraud triage co-pilot (Claude, BYOK). Deploy to
> Cloudflare, own your Postgres.

Website field: the live demo URL (`https://hotlinetopup.pages.dev`).

### Topics (set 8–20; GitHub caps at 20)

Primary (the eight the README leads with):

```
nextjs
prisma
saas
telecom
self-hosted
open-source-alternative
saas-starter
lucia-auth
```

Recommended extras (still under the 20 cap, all literal search terms):

```
back-office
claims-management
fraud-detection
cloudflare-pages
anthropic
bun
typescript
postgresql
```

### Settings checklist (manual, on GitHub)

- [ ] Flip **Template repository** ON (Settings → General) — backs the
      "Use this template" button already in the README.
- [ ] Set the **About** + topics above; add the demo URL to the website field.
- [ ] Pin the repo on the profile; add it to the profile-README hub.
- [ ] Add a social-preview image (the banner from `BANNER.md`).

---

## Launch posts

Post Tue–Thu ~13:00–16:00 UTC. Seed the first comment yourself and reply within
the hour. Personal-story framing out-performs feature lists.

### Show HN

**Title:**
> Show HN: HotlineTopUp – open-source telecom claims back-office with AI fraud triage

**Body:**
> I built HotlineTopUp because prepaid recharge-card disputes (réclamations) are
> high-volume and repetitive: an agent looks up a card by serial, checks the
> voucher status, and marks the claim resolved or held. Most are legitimate; a
> few are fraud (a voucher already consumed, a mismatched amount or MSISDN).
>
> Commercial recharge platforms (Reloadly, Ding, …) give you a hosted dashboard
> you rent per seat/transaction, with your claims data on their servers. This is
> the self-hostable, source-available back-office layer for that workflow — you
> own the Postgres and the deploy.
>
> Stack: Next.js 14 (App Router/RSC + server actions), Prisma, Lucia auth, Bun,
> Tailwind/Radix, a server-paginated TanStack table, OpenAPI generated from the
> same Zod schemas the routes validate with (live Scalar playground at
> /api-docs). The differentiator is an AI "Suggest with AI" triage co-pilot:
> it sends the claim + linked voucher to Claude via forced tool-use and returns
> {risk_score, suggested_resultat, reason}. It's BYOK and **fails open** — no
> key means a deterministic heuristic, so CI/dev/the demo never break.
>
> Hardened for real use: nonce CSP + HSTS, per-route rate-limiting +
> idempotency on the login/AI/write paths, Sentry + OpenTelemetry (no-op without
> a DSN), pino structured logs, 80% coverage gate, CodeQL/Trivy/gitleaks.
>
> Live demo (read-only, matricule 10001 / password123): https://hotlinetopup.pages.dev
> Code + "use this template" + deploy-to-Cloudflare: https://github.com/aliammari1/hotlinetopup
>
> It's source-available, not OSI — free to self-host/study, commercial use is
> gated. Happy to talk about the Hyperdrive→Neon choice, the Zod→OpenAPI single
> source of truth, or the forced-tool-use triage. Feedback welcome.

### r/selfhosted

**Title:**
> I open-sourced a self-hostable telecom recharge-card & claims back-office (Next.js + Postgres, deploy to Cloudflare)

**Body:**
> Self-hostable back-office for prepaid telecom recharge-card claims: staff
> login, a fast filterable table over users/cards/claims, Excel import-export,
> analytics, and an optional AI voucher-fraud triage co-pilot (BYOK Claude;
> degrades to a heuristic with no key). You own the data — it runs on your own
> Postgres, with a one-click Cloudflare (Hyperdrive → Neon) deploy or any
> Node/Postgres host. Source-available license (free to self-host, commercial
> use gated). No telemetry by default; Sentry is opt-in via DSN.
>
> Demo (read-only): https://hotlinetopup.pages.dev · Repo: https://github.com/aliammari1/hotlinetopup
> Would love feedback from anyone running internal tools on Cloudflare/Neon.

### r/nextjs

**Title:**
> A production Next.js 14 SaaS starter: RSC + server actions, Zod→OpenAPI, Lucia auth, AI co-pilot, deploy to Cloudflare

**Body:**
> Sharing a real Next.js 14 App Router app you can also use as a starter. What
> might be useful to copy:
> - **Zod as the single source of truth** — the same schemas drive forms, route
>   validation, and the OpenAPI doc (zod-to-openapi) rendered with a live Scalar
>   playground at /api-docs.
> - **Server actions wired to an AI feature end-to-end** with forced tool-use,
>   a no-key heuristic fallback, per-user rate-limiting, and idempotency so
>   retries don't re-pay the model.
> - **Nonce-based CSP set per request in middleware** (strict-dynamic, no
>   unsafe-inline/eval in prod) — a pattern that's fiddly to get right with the
>   App Router.
> - **Cloudflare via OpenNext + Hyperdrive → Neon** (kept Postgres instead of
>   rewriting the schema for D1) and Sentry/OTel that no-op without a DSN.
>
> Lucia auth (note: v3 is deprecated upstream — migration to Oslo+Arctic is on
> the roadmap below). Demo: https://hotlinetopup.pages.dev · Repo:
> https://github.com/aliammari1/hotlinetopup — happy to answer App Router Qs.

---

## Awesome-list / directory submissions

Submit one entry per list (build a little account history first where required).

**awesome-nextjs** (`unicodeveloper/awesome-nextjs`) — under apps/open-source:

```markdown
- [HotlineTopUp](https://github.com/aliammari1/hotlinetopup) - Self-hostable telecom recharge-card & claims back-office. App Router + RSC + server actions, Zod→OpenAPI with a live Scalar playground, Lucia auth, and a BYOK AI fraud-triage co-pilot. Deploy to Cloudflare.
```

**awesome-selfhosted** (`awesome-selfhosted/awesome-selfhosted`) — note it
requires an OSI license for the main list; this repo is **source-available**, so
target `awesome-selfhosted-non-free` / a "Money, Budgeting & Management" or
"Communication - Custom Communication Systems" adjacent category, and disclose
the license in the PR:

```markdown
- [HotlineTopUp](https://github.com/aliammari1/hotlinetopup) - Back-office for prepaid telecom recharge-card claims (réclamations): staff login, filterable claims/cards table, Excel import-export, analytics, and an optional AI voucher-fraud triage co-pilot. `Source-Available` `Nodejs/Postgres`
```

**Open-source-alternative directories** (web submissions, not PRs):
OpenAlternative, opensource.builders, SaaSHub, LibHunt — positioning:
*"open-source / self-hostable alternative to Reloadly & Ding dashboards."*

---

## Cross-links (ecosystem)

The README footer already links the sibling repos (JobPrep,
github-traffic-analytics, readrealm, WeDrive, awesome-ai-tools). Keep that block
in sync with the profile-README hub so each repo makes the next discoverable.

---

## Roadmap / backlog

Honest, prioritized follow-ups (kept here rather than overstated in the README).

**Near-term**
- [ ] **Migrate off deprecated Lucia v3.** Lucia v3 is deprecated upstream;
      move to the **Oslo + Arctic** building blocks (sessions/cookies/CSRF as
      composable primitives) and add **passkeys/WebAuthn** while reworking the
      auth layer. Pinned and stable for now, but this is the top backlog item.
- [ ] Replace the in-process rate-limit/idempotency store with a distributed
      backend (Upstash Redis or a Cloudflare Durable Object) for multi-instance
      deploys. The `src/lib/rate-limit.ts` store interface is intentionally tiny
      to make this a drop-in swap.
- [ ] Record the `docs/screenshots/ai-triage.gif` and ship the banner from
      `BANNER.md` (README has the TODO placeholders).

**Framework modernization**
- [ ] Next.js 14 → 16 (React Compiler auto-memoization, Turbopack default).
- [ ] Zod v3 → v4, Tailwind v3 → v4 (Oxide).
- [ ] Prisma 5 → 6 with driver adapters wired to Hyperdrive for correct edge
      connection pooling on Workers.
- [ ] Native Anthropic Structured Outputs for the triage call.

**Observability / quality**
- [ ] AI-SDK / OTel GenAI spans on the triage call (token usage, latency, cost).
- [ ] Mutation testing (Stryker) on the rate-limit + triage logic; Lighthouse CI
      + axe-core on the Playwright suite.
- [ ] Supply-chain L2: build provenance + SBOM attestations
      (`actions/attest-build-provenance` + `actions/attest-sbom`).
