import { NextResponse } from 'next/server';

import { buildOpenApiDocument } from '@/lib/openapi';

export const dynamic = 'force-static';

/** Serves the generated OpenAPI 3.0 document for the internal API. */
export function GET() {
  return NextResponse.json(buildOpenApiDocument());
}
