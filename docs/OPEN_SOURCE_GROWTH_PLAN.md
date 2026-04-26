# Open Source Growth Plan

This plan turns the repository review into a practical backlog for Hotline Topup.

## Quick wins

- Add screenshots for the service dashboard, customer portal, billing, monitoring, and analytics flows.
- Add a one-click deployment guide with required environment variables.
- Add tests for recharge-card creation, billing state transitions, customer portal flows, and real-time events.
- Add PWA documentation for offline behavior, install prompts, and notifications.
- Add i18n documentation including right-to-left layout expectations.
- Add `good first issue` tasks for docs, tests, translations, and dashboard polish.

## Bugs and bad practices to watch

- Exposing operator, billing, or service credentials in client-side code.
- Missing idempotency for billing or top-up state changes.
- WebSocket event handling that does not recover after network loss.
- Inconsistent validation between UI forms and API endpoints.
- Missing rate limits for authentication, billing, and recharge operations.

## Star growth strategy

1. Add a live demo with synthetic telecom operators and sample customers.
2. Put dashboard screenshots above the fold in the README.
3. Add GitHub topics such as `nextjs`, `telecom`, `pwa`, `prisma`, and `dashboard`.
4. Publish a technical guide about building a telecom top-up platform.
5. Add a public roadmap for billing, analytics, and operator integrations.

## Trending-library opportunities

- Use Polars for transaction and customer analytics.
- Use Data-Formulator-style dashboards for business metrics.
- Use MarkItDown-style reporting for transaction summaries and audit notes.

## Suggested next PRs

- Add Playwright smoke tests for the main dashboard and customer flows.
- Add PWA offline-mode documentation and tests.
- Add API hardening checklist for billing and top-up endpoints.
