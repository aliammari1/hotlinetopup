import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import prisma from '@/lib/prisma';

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
  try {
    const data = await request.json();
    if (data?.count > 1)
      await prisma.reclamation.createMany({
        data: data?.data,
      });
    else
      await prisma.reclamation.create({
        data: data?.data,
      });
    return NextResponse.json('OK', { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create reclamation(s)' },
      { status: 500 },
    );
  }
}
