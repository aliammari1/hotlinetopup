'use client';

import { MixerHorizontalIcon } from '@radix-ui/react-icons';
import type { Table } from '@tanstack/react-table';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  carterechargeColumns,
  reclamationColumns,
  userColumns,
} from '@/constants';
import { Prisma } from '@prisma/client';

interface DataTableViewOptionsProps<TData> {
  table: Table<TData>;
  modelname: string;
}

export function DataTableViewOptions<TData>({
  table,
  modelname,
}: DataTableViewOptionsProps<TData>) {
  const columns: {
    name: string;
    type: string;
    label: string;
  }[] = [];
  switch (modelname) {
    case Prisma.ModelName.User:
      columns.push(...userColumns);
      break;
    case Prisma.ModelName.Reclamation:
      columns.push(...reclamationColumns);
      break;
    case Prisma.ModelName.Carterecharge:
      columns.push(...carterechargeColumns);
      break;
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label="Toggle columns"
          variant="outline"
          size="sm"
          className="ml-auto hidden h-8 lg:flex"
        >
          <MixerHorizontalIcon className="mr-2 size-4" />
          View
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {table
          .getAllColumns()
          .filter(
            (column) =>
              typeof column.accessorFn !== 'undefined' && column.getCanHide(),
          )
          .map((column) => {
            const columnName = columns.find(
              (col) => col.name === column.id,
            )?.label;
            return (
              <DropdownMenuCheckboxItem
                key={column.id}
                checked={column.getIsVisible()}
                onCheckedChange={(value) => column.toggleVisibility(!!value)}
              >
                <span className="truncate">{columnName}</span>
              </DropdownMenuCheckboxItem>
            );
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
