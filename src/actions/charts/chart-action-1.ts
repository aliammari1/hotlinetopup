'use server';
import prisma from '@/lib/prisma';
import { validateRequest } from '../auth-action';
import { resultatRechargeEnum } from '@/lib/zod';
import { Prisma } from '@prisma/client';

export async function getReclamationsByDay(
  date: Date,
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

export async function getReclamationsByWeek(
  start: Date,
  end: Date,
): Promise<{ success: number; pending: number; total: number }> {
  const { user } = await validateRequest();
  if (!user) return { success: 0, pending: 0, total: 0 };

  const whereClause: Prisma.ReclamationWhereInput = {
    date_reclamation: {
      gte: start,
      lte: end,
    },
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

export async function getReclamationsByMonth(
  start: Date,
  end: Date,
): Promise<{ success: number; pending: number; total: number }> {
  const { user } = await validateRequest();
  if (!user) return { success: 0, pending: 0, total: 0 };

  const whereClause: Prisma.ReclamationWhereInput = {
    date_reclamation: {
      gte: start,
      lte: end,
    },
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

export async function getWeeklyReclamations() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1));

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return date;
  });

  const reclamationsPromises = weekDates.map(async (date) => {
    const { success, pending, total } = await getReclamationsByDay(
      new Date(date),
    );
    return {
      date: date.toISOString().split('T')[0],
      success,
      pending,
      total,
    };
  });

  const weeklyReclamations = await Promise.all(reclamationsPromises);
  const totalReclamationsCount = weeklyReclamations.reduce(
    (acc, day) => ({
      success: acc.success + day.success,
      pending: acc.pending + day.pending,
      total: acc.total + day.total,
    }),
    { success: 0, pending: 0, total: 0 },
  );

  return {
    data: weeklyReclamations,
    count: totalReclamationsCount,
  };
}

export async function getMonthlyReclamations() {
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  const weeks = [];
  const startOfWeek = new Date(firstDayOfMonth);
  while (startOfWeek <= lastDayOfMonth) {
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    if (endOfWeek > lastDayOfMonth) {
      endOfWeek.setTime(lastDayOfMonth.getTime());
    }
    weeks.push({ start: new Date(startOfWeek), end: new Date(endOfWeek) });
    startOfWeek.setDate(startOfWeek.getDate() + 7);
  }

  const reclamationsPromises = weeks.map(async (week) => {
    week.start.setHours(0, 0, 0, 0);
    week.end.setHours(23, 59, 59, 999);
    const { success, pending, total } = await getReclamationsByWeek(
      week.start,
      week.end,
    );
    return {
      week: `${week.start.toISOString().split('T')[0]} - ${week.end.toISOString().split('T')[0]}`,
      success,
      pending,
      total,
    };
  });

  const monthlyReclamations = await Promise.all(reclamationsPromises);
  const totalReclamationsCount = monthlyReclamations.reduce(
    (acc, week) => ({
      success: acc.success + week.success,
      pending: acc.pending + week.pending,
      total: acc.total + week.total,
    }),
    { success: 0, pending: 0, total: 0 },
  );

  return {
    data: monthlyReclamations,
    count: totalReclamationsCount,
  };
}

export async function getYearlyReclamations() {
  const today = new Date();

  const months = Array.from({ length: 12 }, (_, i) => {
    const startOfMonth = new Date(today.getFullYear(), i, 1);
    const endOfMonth = new Date(today.getFullYear(), i + 1, 0);
    return { start: startOfMonth, end: endOfMonth };
  });

  const reclamationsPromises = months.map(async (month) => {
    month.start.setHours(0, 0, 0, 0);
    month.end.setHours(23, 59, 59, 999);
    const { success, pending, total } = await getReclamationsByMonth(
      month.start,
      month.end,
    );
    return {
      month: month.start.toISOString().split('T')[0].slice(0, 7),
      success,
      pending,
      total,
    };
  });

  const yearlyReclamations = await Promise.all(reclamationsPromises);
  const totalReclamationsCount = yearlyReclamations.reduce(
    (acc, month) => ({
      success: acc.success + month.success,
      pending: acc.pending + month.pending,
      total: acc.total + month.total,
    }),
    { success: 0, pending: 0, total: 0 },
  );

  return {
    data: yearlyReclamations,
    count: totalReclamationsCount,
  };
}

export async function getReclamationsByPeriod(
  startDate: Date,
  endDate: Date,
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
    const { success, pending, total } = await getReclamationsByDay(currentDate);

    results.push({
      date: new Date(currentDate).toISOString().split('T')[0],
      success,
      pending,
      total,
    });

    currentDate.setDate(currentDate.getDate() + 1);
    currentDate.setHours(0, 0, 0, 0); // Ensure the time is set to the start of the next day
  }

  return results;
}
