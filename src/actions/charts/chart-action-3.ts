'use server';
import prisma from '@/lib/prisma';
import { validateRequest } from '../auth-action';
import { resultatRechargeEnum } from '@/lib/zod';
import { Prisma } from '@prisma/client';

export async function getReclamationsByDayClient(
  date: Date,
  mobileNumber: string,
): Promise<{ success: number; pending: number; total: number }> {
  const { user } = await validateRequest();
  if (!user) return { success: 0, pending: 0, total: 0 };
  const startOfDay = new Date(date.setHours(0, 0, 0, 0));
  const endOfDay = new Date(date.setHours(23, 59, 59, 999));

  const whereClause: Prisma.ReclamationWhereInput = {
    date_reclamation: {
      gte: startOfDay,
      lte: endOfDay,
    },
    msisdn_client: mobileNumber,
    ...(user.isAdmin ? {} : { id_user: user.id }),
  };

  const [success, pending, total] = await Promise.all([
    prisma.reclamation.count({
      where: {
        ...whereClause,
        resultat_recharge: resultatRechargeEnum.Values.Traite,
      },
    }),
    prisma.reclamation.count({
      where: {
        ...whereClause,
        resultat_recharge: resultatRechargeEnum.Values.NonTraite,
      },
    }),
    prisma.reclamation.count({ where: whereClause }),
  ]);

  return { success, pending, total };
}

export async function getClientsWithReclamations(
  startDate: Date,
  endDate: Date,
  mobileNumber: string,
): Promise<
  { date: string; success: number; pending: number; total: number }[]
> {
  const results: {
    date: string;
    success: number;
    pending: number;
    total: number;
  }[] = [];

  const currentDate = new Date(startDate);
  currentDate.setHours(0, 0, 0, 0); // Ensure the time is set to the start of the day

  while (currentDate <= endDate) {
    const { success, pending, total } = await getReclamationsByDayClient(
      currentDate,
      mobileNumber,
    );

    results.push({
      date: new Date(currentDate).toISOString().split('T')[0],
      success,
      pending,
      total,
    });

    currentDate.setDate(currentDate.getDate() + 1);
    currentDate.setHours(0, 0, 0, 0); // Ensure the time is set to the start of the next day
  }
  console.log(results);
  return results;
}

export async function getClientMobileNumbers() {
  const distinctMobileNumbers = await prisma.reclamation.groupBy({
    by: ['msisdn_client'],
    _count: {
      msisdn_client: true,
    },
    take: 10,
    skip: 0,
    orderBy: {
      msisdn_client: 'asc',
    },
  });

  return distinctMobileNumbers.map((group) => group.msisdn_client);
}

export async function searchClientMobileNumbers(query: string) {
  const distinctMobileNumbers = await prisma.reclamation.groupBy({
    by: ['msisdn_client'],
    where: {
      msisdn_client: {
        contains: query,
      },
    },
    _count: {
      msisdn_client: true,
    },
    take: 10,
    skip: 0,
    orderBy: {
      msisdn_client: 'asc',
    },
  });

  return distinctMobileNumbers.map((group) => group.msisdn_client);
}
