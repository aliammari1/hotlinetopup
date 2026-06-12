import pino, { type Logger } from 'pino';

/**
 * Structured (JSON) application logger.
 *
 * Replaces ad-hoc `console.*` / swallowed `catch {}` blocks so failures are
 * actually observable (and ready to be correlated with Sentry / OTel traces).
 *
 * - `level` is driven by `LOG_LEVEL` (defaults to `info`, `debug` in dev).
 * - In production / on the edge we emit raw JSON (one line per event) which any
 *   log drain (Cloudflare, Grafana Loki, Datadog, …) can ingest directly.
 * - In local dev we pretty-print **only if** `pino-pretty` is installed; we never
 *   hard-depend on it so the bundle stays lean for the Workers runtime.
 */

const isProd = process.env.NODE_ENV === 'production';
const level =
  process.env.LOG_LEVEL ?? (process.env.NODE_ENV === 'development' ? 'debug' : 'info');

function createLogger(): Logger {
  const base = {
    service: 'hotlinetopup',
    env: process.env.NODE_ENV ?? 'development',
  };

  // Pretty transport is dev-only and best-effort: if it isn't installed we fall
  // back to plain JSON rather than crashing.
  if (!isProd) {
    try {
      require.resolve('pino-pretty');
      return pino({
        level,
        base,
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'SYS:standard' },
        },
      });
    } catch {
      // pino-pretty not present — fall through to JSON.
    }
  }

  return pino({ level, base });
}

export const logger = createLogger();

/** Return a child logger scoped to a component (e.g. `log('ai-triage')`). */
export function log(component: string, fields: Record<string, unknown> = {}): Logger {
  return logger.child({ component, ...fields });
}
