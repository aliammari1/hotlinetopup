'use memo';

import * as React from 'react';
import type { SearchParams } from '@/types';

import { Skeleton } from '@/components/ui/skeleton';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';

import { Shell } from '@/components/shell';

import { getAllData } from '@/lib/db';
import { Prisma, Carterecharge } from '@prisma/client';
import { DateRangePicker } from '@/components/date-range-picker';
import { ShadcnTable } from '@/components/data-table-components/table';
import { ItemTableProvider } from '@/components/data-table-components/table-provider';
import { DashboardTableSearchParamsSchema } from '@/lib/zod';
// import { TasksTableProvider } from "./_components/tasks-table-provider"

export interface IndexPageProps {
  searchParams: SearchParams;
}

export default async function IndexPage({ searchParams }: IndexPageProps) {
  const search = DashboardTableSearchParamsSchema.parse(searchParams);
  const modelname = Prisma.ModelName.Carterecharge;
  type model = Carterecharge;
  const dataPromise = getAllData<model>(search, modelname, searchParams);
  // const dataPromise = getData<model>(modelname, searchParams);

  return (
    <Shell className="gap-2">
      {/**
       * The `TasksTableProvider` is use to enable some feature flags for the `TasksTable` component.
       * Feel free to remove this, as it's not required for the `TasksTable` component to work.
       */}
      <ItemTableProvider>
        {/**
         * The `DateRangePicker` component is used to render the date range picker UI.
         * It is used to filter the tasks based on the selected date range it was created at.
         * The business logic for filtering the tasks based on the selected date range is handled inside the component.
         */}
        <React.Suspense fallback={<Skeleton className="h-7 w-52" />}>
          <DateRangePicker
            triggerSize="sm"
            triggerClassName="ml-auto w-56 sm:w-60"
            align="end"
          />
        </React.Suspense>
        <React.Suspense
          fallback={
            <DataTableSkeleton
              columnCount={5}
              searchableColumnCount={1}
              filterableColumnCount={2}
              cellWidths={['10rem', '40rem', '12rem', '12rem', '8rem']}
              shrinkZero
            />
          }
        >
          {/**
           * Passing promises and consuming them using React.use for triggering the suspense fallback.
           * @see https://react.dev/reference/react/use
           */}
          <ShadcnTable<model> modelname={modelname} dataPromise={dataPromise} />
        </React.Suspense>
      </ItemTableProvider>
    </Shell>
  );
}
