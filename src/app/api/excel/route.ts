import prisma from '@/lib/prisma';
import { Carterecharge, Prisma, Reclamation, User } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const modelname = params?.get('modelname');
    const offset = params.get('offset');
    const take = params.get('take');
    if (modelname && offset && take) {
      let data: (User | Reclamation | Carterecharge)[] = [];
      let dataLength = 0;
      switch (modelname) {
        case Prisma.ModelName.User:
          [data, dataLength] = await Promise.all([
            prisma.user.findMany({
              skip: Number(offset),
              take: Number(take),
            }),
            await prisma.user.count(),
          ]);
          break;
        case Prisma.ModelName.Reclamation:
          [data, dataLength] = await Promise.all([
            prisma.reclamation.findMany({
              skip: Number(offset),
              take: Number(take),
            }),
            await prisma.reclamation.count(),
          ]);
          break;
        case Prisma.ModelName.Carterecharge:
          [data, dataLength] = await Promise.all([
            prisma.carterecharge.findMany({
              skip: Number(offset),
              take: Number(take),
            }),
            await prisma.carterecharge.count(),
          ]);
          break;
        default:
          break;
      }
      return NextResponse.json({ data, count: dataLength });
    }
    return NextResponse.json({ data: [], count: 0 });
  } catch (error) {
    console.error(error);
    return NextResponse.json('Internal Server Error', { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { data, modelname, count } = await request.json();
    if (count > 1) {
      switch (modelname) {
        case Prisma.ModelName.User:
          await prisma.user.createMany({
            data,
          });
          break;
        case Prisma.ModelName.Reclamation:
          await prisma.reclamation.createMany({
            data,
          });
          break;
        case Prisma.ModelName.Carterecharge:
          await prisma.carterecharge.createMany({
            data,
          });
          break;
        default:
          break;
      }
    }
  } catch (error) {
    console.log(error);
    return NextResponse.json('Internal Server Error', { status: 500 });
  }
  return NextResponse.json('OK', { status: 200 });
}
