import { verifyRequestOrigin } from 'lucia';
import { NextResponse, NextRequest } from 'next/server';

/**
 * Build a nonce-based Content-Security-Policy. The nonce is regenerated per
 * request and forwarded to the app via the `x-nonce` request header so server
 * components can attach it to any inline <script>. `strict-dynamic` lets
 * Next.js's own bootstrap scripts (which carry the nonce) load their chunks
 * without an `unsafe-inline`/`unsafe-eval` allowance.
 */
function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV === 'development';
  return [
    `default-src 'self'`,
    // 'unsafe-eval' is dev-only (React refresh / fast refresh).
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: https://ui-avatars.com`,
    `font-src 'self' data:`,
    `connect-src 'self'`,
    `frame-ancestors 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `object-src 'none'`,
    ...(isDev ? [] : [`upgrade-insecure-requests`]),
  ].join('; ');
}

export async function middleware(request: NextRequest): Promise<NextResponse> {
  // Origin check for state-changing requests (unchanged behaviour).
  if (request.method !== 'GET') {
    const originHeader = request.headers.get('Origin');
    // NOTE: You may need to use `X-Forwarded-Host` instead
    const hostHeader = request.headers.get('Host');
    if (
      !originHeader ||
      !hostHeader ||
      !verifyRequestOrigin(originHeader, [hostHeader])
    ) {
      return new NextResponse(null, { status: 403 });
    }
  }

  // Per-request nonce + CSP.
  const nonce = crypto.randomUUID().replace(/-/g, '');
  const csp = buildCsp(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  matcher: [
    // Apply to pages (CSP) but skip api, static assets, and the Scalar docs page
    // (it loads its CDN bundle + inline bootstrap and is exempted in next.config).
    {
      source:
        '/((?!api|api-docs|static|.*\\..*|_next|monitoring|icon.png|favicon.ico|sitemap.xml|robots.txt).*)',
      missing: [{ type: 'header', key: 'next-router-prefetch' }],
    },
  ],
};
