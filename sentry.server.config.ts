import * as Sentry from '@sentry/nextjs';

/**
 * Server-side Sentry init. No-op unless `SENTRY_DSN` is set, so local dev, CI,
 * and the public demo run without any external dependency or noise.
 */
const dsn = process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV,
    // OpenTelemetry-compatible tracing. Tune the sample rate per environment.
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    // Scrub request bodies / headers; this is a claims back-office with PII.
    sendDefaultPii: false,
  });
}
