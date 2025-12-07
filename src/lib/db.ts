import { DashboardTableSearchParamsSchema } from './zod';
import { unstable_noStore as noStore } from 'next/cache';
import { Prisma } from '@prisma/client';
import prisma from './prisma';
import { validateRequest } from '@/actions/auth-action';
import { z } from 'zod';
import { filterColumn } from './filter-column';
import { SearchParams } from '@/types';
import {
  carterechargeColumns,
  reclamationColumns,
  userColumns,
} from '@/constants';
async function buildFilters(
  input: z.infer<typeof DashboardTableSearchParamsSchema>,
  searchParams: SearchParams,
  globalFilter: string,
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge,
) {
  noStore();
  const { email, title, status, priority, from, to } = input;

  const filters = [];

  if (searchParams) {
    const columns = getCols(modelname);

    Object.keys(searchParams).forEach((key) => {
      const matchingColumn = columns.find((column) => column.name === key);
      if (matchingColumn) {
        switch (matchingColumn.type) {
          case 'string':
            filters.push(
              filterColumn({
                column: matchingColumn.name,
                value: searchParams[key] as string,
              }),
            );
            break;
        }
      }
    });
  }

  const { user } = await validateRequest();
  if (user && !user.isAdmin && modelname === Prisma.ModelName.Reclamation)
    filters.push({ id_user: user.id });
  if (email)
    filters.push(
      filterColumn({
        column: 'email',
        value: email,
      }),
    );

  const fromDay = from ? new Date(from) : null;
  const toDay = to ? new Date(to) : null;
  if (fromDay && toDay)
    switch (modelname) {
      case Prisma.ModelName.User:
        filters.push({ created_at: { gte: fromDay, lte: toDay } });
        break;
      case Prisma.ModelName.Reclamation:
        filters.push({ date_reclamation: { gte: fromDay, lte: toDay } });
        break;
      case Prisma.ModelName.Carterecharge:
        filters.push({ usage_date: { gte: fromDay, lte: toDay } });
        break;
    }

  if (globalFilter) {
    const fields = getCols(modelname);
    for (const column of fields) {
      if (column.type === 'string') {
        filters.push({
          [column.name]: { contains: globalFilter, mode: 'insensitive' },
        });
      } else if (column.type === 'number') {
        const value = parseInt(globalFilter);
        if (!isNaN(value) && value <= 2147483647 && value >= -2147483648) {
          filters.push({
            [column.name]: {
              equals: parseInt(globalFilter),
            },
          });
        }
      }
    }
  }

  return filters;
}

async function executeQuery<T>(
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge,
  offset: number,
  per_page: number,
  orderByClause: any,
  finalFilters: any,
): Promise<{ items: T[]; total: number }> {
  noStore();
  let items: T[] = [];
  let total: number = 0;
  switch (modelname) {
    case Prisma.ModelName.User:
      items = (await prisma.user.findMany({
        skip: offset,
        take: per_page,
        orderBy: orderByClause,
        where: finalFilters,
      })) as T[];
      total = await prisma.user.count({
        where: finalFilters,
      });
      break;
    case Prisma.ModelName.Reclamation:
      items = (await prisma.reclamation.findMany({
        skip: offset,
        take: per_page,
        orderBy: orderByClause,
        where: finalFilters,
      })) as T[];
      total = await prisma.reclamation.count({
        where: finalFilters,
      });
      break;
    case Prisma.ModelName.Carterecharge:
      items = (await prisma.carterecharge.findMany({
        skip: offset,
        take: per_page,
        orderBy: orderByClause,
        where: finalFilters,
      })) as T[];
      total = await prisma.carterecharge.count({
        where: finalFilters,
      });
      break;
  }

  return { items, total };
}

// Main function
export async function getAllData<T>(
  input: z.infer<typeof DashboardTableSearchParamsSchema>,
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge,
  searchParams: SearchParams,
): Promise<{ data: T[]; pageCount: number }> {
  noStore();
  const { page, per_page, globalFilter = '', sort, operator } = input;
  try {
    const offset = (page - 1) * per_page;
    const orderByClause = sort
      ? [{ [sort.split('.')[0]]: sort.split('.')[1] }]
      : undefined;
    const filters = await buildFilters(
      input,
      searchParams,
      globalFilter,
      modelname,
    );
    const logicalOperator =
      operator === 'or' || globalFilter !== '' ? 'OR' : 'AND';
    const finalFilters =
      filters.length > 0 ? { [logicalOperator]: filters } : undefined;

    const { items, total } = await executeQuery<T>(
      modelname,
      offset,
      per_page,
      orderByClause,
      finalFilters,
    );

    const pageCount = Math.ceil(total / per_page);
    return { data: items, pageCount };
  } catch (err) {
    console.error(err);
    return { data: [], pageCount: 0 };
  }
}

export const getCols = (
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge,
): { name: string; type: string; label: string }[] => {
  switch (modelname) {
    case Prisma.ModelName.User:
      return userColumns;
    case Prisma.ModelName.Reclamation:
      return reclamationColumns;
    case Prisma.ModelName.Carterecharge:
      return carterechargeColumns;
  }
};
