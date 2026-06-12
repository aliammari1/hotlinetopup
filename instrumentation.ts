import * as Sentry from '@sentry/nextjs';

/**
 * Next.js instrumentation hook. Loads the right Sentry runtime config and wires
 * OpenTelemetry traces. Everything is a no-op without a DSN (see configs).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
}

export const onRequestError = Sentry.captureRequestError;
