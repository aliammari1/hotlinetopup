import prisma from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const id = searchParams?.get('id');
  const offset = searchParams?.get('offset');
  const take = searchParams?.get('take');
  if (id) {
    const carteDeRecharge = await prisma.carterecharge.findUnique({
      where: {
        numero_serie: String(id),
      },
    });
    return NextResponse.json(carteDeRecharge, { status: 200 });
  } else if (offset !== null && take !== null) {
    const offsetNum = Number(offset);
    const takeNum = Number(take);
    const carteDeRecharges = await prisma.carterecharge.findMany({
      skip: offsetNum,
      take: takeNum,
    });

    const newOffset =
      carteDeRecharges.length >= takeNum ? offsetNum + takeNum : null;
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
