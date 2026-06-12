import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'API Reference — HotlineTopUp',
  description: 'Interactive reference for the HotlineTopUp internal API.',
};

/**
 * Single-page API reference for the 5 internal route handlers, rendered with
 * Scalar against the generated OpenAPI spec at /api/openapi. Scalar is loaded
 * from its CDN so we don't pull a heavy viewer dependency into the bundle — this
 * is a small internal API, not a public docs product.
 */
export default function ApiDocsPage() {
  return (
    <html lang="en">
      <head>
        <title>API Reference — HotlineTopUp</title>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body style={{ margin: 0 }}>
        <script
          id="api-reference"
          data-url="/api/openapi"
          data-configuration='{"theme":"purple","layout":"modern"}'
        />
        {/* eslint-disable-next-line @next/next/no-sync-scripts -- standalone reference page outside the app shell; Scalar bootstraps from this CDN script. */}
        <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference" />
      </body>
    </html>
  );
}
