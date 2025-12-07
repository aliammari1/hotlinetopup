import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import prisma from '@/lib/prisma';

const getStartOfWeek = (date: Date) => {
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(date.setDate(diff));
};

const getEndOfWeek = (date: Date) => {
  const startOfWeek = getStartOfWeek(date);
  return new Date(startOfWeek.setDate(startOfWeek.getDate() + 6));
};

export async function GET(request: NextRequest) {
  // const { user } = await validateRequest();
  // console.log(user);
  // if (!user || !user.isAdmin)
  //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = request.nextUrl;
  const chartType = searchParams.get('charttype');
  switch (chartType) {
    case 'day': {
      const today = new Date();
      const startOfWeek = getStartOfWeek(new Date(today));
      const endOfWeek = getEndOfWeek(new Date(today));
      console.log(startOfWeek, ' ', endOfWeek);
      const data = await prisma.reclamation.findMany({
        where: {
          date_reclamation: {
            gte: startOfWeek,
            lte: endOfWeek,
          },
        },
      });
      return NextResponse.json(
        {
          data,
        },
        { status: 200 },
      );
    }
    case 'week': {
      const today = new Date();
      const startOfWeek = getStartOfWeek(new Date(today));
      const endOfWeek = getEndOfWeek(new Date(today));
      console.log(startOfWeek, ' ', endOfWeek);
      const data = await prisma.reclamation.findMany({
        where: {
          date_reclamation: {
            gte: startOfWeek,
            lte: endOfWeek,
          },
        },
      });
      return NextResponse.json(
        { data },
        {
          status: 404,
        },
      );
    }
    default:
      return NextResponse.json(
        { data: 'No Data Found For this chart was found' },
        {
          status: 404,
        },
      );
  }
}
