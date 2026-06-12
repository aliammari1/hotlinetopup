import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { log } from '@/lib/logger';
import prisma from '@/lib/prisma';
import {
  clientIp,
  rateLimit,
  rateLimitHeaders,
  withIdempotency,
} from '@/lib/rate-limit';

const logger = log('api:reclamations');

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const search = Number(searchParams.get('search')) ?? 0;
  const offset = Number(searchParams.get('offset')) ?? 0;
  const reclamations = await prisma.reclamation.findMany({
    skip: offset,
    where: {
      OR: [{ numero_serie: { equals: search.toString() } }],
    },
  });

  const newOffset = reclamations.length >= 5 ? offset + 5 : null;
  return NextResponse.json(
    {
      reclamations: reclamations.slice(offset, offset + 5),
      newOffset,
      totalReclamations: reclamations.length,
    },
    { status: 200 },
  );
}

export async function POST(request: NextRequest) {
  // Rate limit mutating writes per client (60/min) to blunt bursts & abuse.
  const ip = clientIp(request.headers);
  const limit = rateLimit(`api:reclamations:POST:${ip}`, {
    limit: 60,
    windowMs: 60_000,
  });
  if (!limit.success) {
    logger.warn({ ip }, 'reclamations POST rate limited');
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  try {
    const data = await request.json();
    // Idempotency-Key makes client retries safe (no duplicate inserts).
    const idempotencyKey = request.headers.get('Idempotency-Key');
    await withIdempotency(idempotencyKey, async () => {
      if (data?.count > 1)
        await prisma.reclamation.createMany({
          data: data?.data,
        });
      else
        await prisma.reclamation.create({
          data: data?.data,
        });
      return true;
    });
    logger.info({ ip, count: data?.count ?? 1 }, 'reclamation(s) created');
    return NextResponse.json('OK', {
      status: 200,
      headers: rateLimitHeaders(limit),
    });
  } catch (error) {
    logger.error({ ip, err: error }, 'failed to create reclamation(s)');
    return NextResponse.json(
      { error: 'Failed to create reclamation(s)' },
      { status: 500 },
    );
  }
}
