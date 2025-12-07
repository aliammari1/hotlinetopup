'use client';

import * as React from 'react';
import { DotsHorizontalIcon } from '@radix-ui/react-icons';
import { Column, type ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UpdateSheet } from './update-sheet';
import { Prisma } from '@prisma/client';
import { ArrowUpDown } from 'lucide-react';
import { modelWithId } from '@/constants';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/handle-error';
import { ActivateAccount, DesactivateAccount } from '@/actions/auth-action';
import { getCols } from '@/lib/db';

export function getColumns<T extends modelWithId>(
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge,
): ColumnDef<T>[] {
  const columnKeys = getCols(modelname);
  const ACCOUNT_ACTIONS = {
    ACTIVATE: 'Activer le compte',
    DEACTIVATE: 'Desactiver le compte',
  };

  return [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-0.5"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-0.5"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    ...columnKeys.map((col) => ({
      meta: col.name,
      accessorKey: col.name,
      header: ({ column }: { column: Column<T> }) => {
        let text = col.label;
        return (
          <Button
            variant="ghost"
            onClick={() =>
              column.toggleSorting &&
              column.toggleSorting(column.getIsSorted() === 'asc')
            }
          >
            {text}
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }: { row: any }) => {
        const value = row.getValue(col.name);
        const formattedValue =
          value instanceof Date
            ? value.toISOString().slice(0, 16).replace('T', ' ')
            : String(value);
        return <div className="lowercase">{formattedValue}</div>;
      },
    })),
    {
      id: 'actions',
      cell: function Cell({ row }) {
        const [isUpdatePending, startUpdateTransition] = React.useTransition();
        const [showUpdateTaskSheet, setShowUpdateTaskSheet] =
          React.useState(false);
        // const [showDeleteTaskDialog, setShowDeleteTaskDialog] =
        //   React.useState(false);

        return (
          <>
            <UpdateSheet<T>
              open={showUpdateTaskSheet}
              onOpenChange={setShowUpdateTaskSheet}
              item={row.original}
              modelname={modelname}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  aria-label="Open menu"
                  variant="ghost"
                  className="flex size-8 p-0 data-[state=open]:bg-muted"
                >
                  <DotsHorizontalIcon className="size-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onSelect={() => setShowUpdateTaskSheet(true)}>
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    {(() => {
                      switch (modelname) {
                        case Prisma.ModelName.User:
                          return 'Activate/Deactivate Account';
                        case Prisma.ModelName.Reclamation:
                          return 'Change status Reclamations';
                        default:
                          return null;
                      }
                    })()}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {((): React.ReactNode => {
                      switch (modelname) {
                        case Prisma.ModelName.User:
                          return (
                            <DropdownMenuRadioGroup
                              value={String(row.original.id)}
                              onValueChange={(value) => {
                                console.log(value);

                                switch (value) {
                                  case ACCOUNT_ACTIONS.ACTIVATE:
                                    startUpdateTransition(() => {
                                      toast.promise(
                                        ActivateAccount(row.original.id),
                                        {
                                          loading: 'Activating...',
                                          success: 'Account activated',
                                          error: (err) => getErrorMessage(err),
                                        },
                                      );
                                    });
                                    break;
                                  case ACCOUNT_ACTIONS.DEACTIVATE:
                                    startUpdateTransition(() => {
                                      toast.promise(
                                        DesactivateAccount(row.original.id),
                                        {
                                          loading: 'Desactivating...',
                                          success: 'Account desactivated',
                                          error: (err) => getErrorMessage(err),
                                        },
                                      );
                                    });
                                    break;
                                  default:
                                    return null;
                                }
                              }}
                            >
                              {Object.values(ACCOUNT_ACTIONS).map((label) => (
                                <DropdownMenuRadioItem
                                  key={label}
                                  value={label}
                                  className="capitalize"
                                  disabled={isUpdatePending}
                                >
                                  {label}
                                </DropdownMenuRadioItem>
                              ))}
                            </DropdownMenuRadioGroup>
                          );
                        case Prisma.ModelName.Reclamation:
                          return (
                            <DropdownMenuRadioGroup
                              value={String(row.original.id)}
                              onValueChange={(value) => {
                                console.log(value);
                                // startUpdateTransition(() => {
                                //   toast.promise(
                                //     updateItem({
                                //       id: row.original.id,
                                //       label: value as string,
                                //     }),
                                //     {
                                //       loading: 'Updating...',
                                //       success: 'Label updated',
                                //       error: (err) => getErrorMessage(err),
                                //     },
                                //   );
                                // });
                              }}
                            >
                              {['traite', 'nonTraite'].map((label) => (
                                <DropdownMenuRadioItem
                                  key={label}
                                  value={label}
                                  className="capitalize"
                                  disabled={isUpdatePending}
                                >
                                  {label}
                                </DropdownMenuRadioItem>
                              ))}
                            </DropdownMenuRadioGroup>
                          );
                        default:
                          return null;
                      }
                    })()}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSeparator />
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        );
      },
      size: 40,
    },
  ];
}
