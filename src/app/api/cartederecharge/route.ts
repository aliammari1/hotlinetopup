import prisma from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const id = Number(searchParams?.get('id'));
  const offset = Number(searchParams?.get('offset'));
  const take = Number(searchParams?.get('take'));
  if (id) {
    const carteDeRecharge = await prisma.carterecharge.findUnique({
      where: {
        numero_serie: String(id),
      },
    });
    return NextResponse.json(carteDeRecharge, { status: 200 });
  } else if (!isNaN(offset) && !isNaN(take)) {
    console.log('offset', offset, 'take', take);
    const carteDeRecharges = await prisma.carterecharge.findMany({
      skip: offset,
      take,
    });

    const newOffset = carteDeRecharges.length >= take ? offset + take : null;
    const totalCartesDeRecharges = await prisma.carterecharge.count();
    return NextResponse.json(
      {
        data: carteDeRecharges,
        newOffset,
        totalCartesDeRecharges,
      },
      { status: 200 },
    );
  } else return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
}
