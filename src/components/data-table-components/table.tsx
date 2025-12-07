'use client';
'use memo';

import * as React from 'react';
import { type DataTableFilterField } from '@/types';

import { useDataTable } from '@/hooks/use-data-table';
import { DataTableAdvancedToolbar } from '@/components/data-table/advanced/data-table-advanced-toolbar';
import { DataTable } from '@/components/data-table/data-table';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';

import { getColumns } from './table-columns';
import { TableToolbarActions } from './table-toolbar-actions';
import { useItemTable } from './table-provider';
import { modelWithId } from '@/constants';
import { getAllData } from '@/lib/db';
import { Prisma } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';

interface TableProps<T> {
  dataPromise: ReturnType<typeof getAllData<T>>;
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge;
}

export function ShadcnTable<T extends modelWithId>({
  dataPromise,
  modelname,
}: TableProps<T>) {
  const { featureFlags } = useItemTable();

  const { data, pageCount } = React.use(dataPromise);
  const [globalFilter, setGlobalFilter] = React.useState('');
  // Memoize the columns so they don't re-render on every render
  const columns = React.useMemo(() => getColumns<T>(modelname), [modelname]);

  /**
   * This component can render either a faceted filter or a search filter based on the `options` prop.
   *
   * @prop options - An array of objects, each representing a filter option. If provided, a faceted filter is rendered. If not, a search filter is rendered.
   *
   * Each `option` object has the following properties:
   * @prop {string} label - The label for the filter option.
   * @prop {string} value - The value for the filter option.
   * @prop {React.ReactNode} [icon] - An optional icon to display next to the label.
   * @prop {boolean} [withCount] - An optional boolean to display the count of the filter option.
   */
  const filterFields: DataTableFilterField<T>[] = [
    ...Object.values(columns)
      .filter((column: ColumnDef<T>) => !column?.id)
      .map((column) => {
        return {
          label: column?.meta as string,
          value: column?.meta as keyof T,
          placeholder: `Filter ${column?.meta}...`,
        };
      }),
  ];
  const { table } = useDataTable({
    data,
    columns,
    pageCount,
    /* optional props */
    filterFields,
    enableAdvancedFilter: featureFlags.includes('advancedFilter'),
    enableGlobalFilter: true,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: 'includesString',
    globalFilter,
    initialState: {
      sorting: [{ id: 'id' as Extract<keyof T, string>, desc: false }],
      columnPinning: { right: ['actions'] },
    },
    // For remembering the previous row selection on page change
    getRowId: (originalRow, index) => `${originalRow.id}-${index}`,
    /* */
  });

  return (
    <DataTable table={table}>
      {featureFlags.includes('advancedFilter') ? (
        <DataTableAdvancedToolbar
          table={table}
          filterFields={filterFields}
          modelname={modelname}
        >
          <TableToolbarActions modelname={modelname} table={table} />
        </DataTableAdvancedToolbar>
      ) : (
        <DataTableToolbar
          modelname={modelname}
          table={table}
          filterFields={filterFields}
          globalFilter={globalFilter}
          setGlobalFilter={setGlobalFilter}
        >
          <TableToolbarActions modelname={modelname} table={table} />
        </DataTableToolbar>
      )}
    </DataTable>
  );
}
