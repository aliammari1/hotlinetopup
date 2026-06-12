import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const offsetParam = searchParams.get('offset');
  const takeParam = searchParams.get('take');
  const offset = offsetParam !== null ? Number(offsetParam) : 0;
  const take = takeParam !== null ? Number(takeParam) : 5; // Default to 5 if not provided

  const users = await prisma.user.findMany({
    skip: offset,
    take,
  });

  const newOffset = users.length >= take ? offset + take : null;
  const totalUsers = await prisma.user.count();
  return NextResponse.json(
    {
      data: users,
      newOffset,
      totalUsers,
    },
    { status: 200 },
  );
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    if (data?.count > 1)
      await prisma.user.createMany({
        data: data?.data,
      });
    else
      await prisma.user.create({
        data: data?.data,
      });
    return NextResponse.json('OK', { status: 200 });
  } catch (error) {
    console.error('Failed to create user(s):', error);
    return NextResponse.json(
      { error: 'Failed to create user(s)' },
      { status: 500 },
    );
  }
}
