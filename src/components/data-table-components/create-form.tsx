'use client';

import * as React from 'react';
import { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { resultatRechargeEnum } from '@/lib/zod';
import LabelInputContainer from '@/components/ui/LabelInputContainer';
import { Input } from '@/components/ui/input';
import { Prisma } from '@prisma/client';
import { PasswordInput } from '../ui/password-input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Switch } from '../ui/switch';
import { getCols } from '@/lib/db';

interface CreateFormProps<T extends FieldValues>
  extends Omit<React.ComponentPropsWithRef<'form'>, 'onSubmit'> {
  children: React.ReactNode;
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void;
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge;
}

const fetchColumns = async (
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge,
) => {
  const cols = getCols(modelname);
  console.log(cols);
  switch (modelname) {
    case Prisma.ModelName.User:
      return cols.filter(
        (column) =>
          ![
            'created_at',
            'updated_at',
            'desactivated_at',
            'id',
            'sessions',
            'reclamations',
          ].includes(column.name),
      );
    case Prisma.ModelName.Reclamation:
      return cols.filter(
        (column) =>
          !['id', 'id_user', 'user', 'carterecharge'].includes(column.name),
      );
    case Prisma.ModelName.Carterecharge:
      return cols.filter(
        (column) => !['id', 'reclamations'].includes(column.name),
      );
    default:
      return cols;
  }
};

export function CreateForm<T extends FieldValues>({
  form,
  onSubmit,
  children,
  modelname,
}: CreateFormProps<T>) {
  const [columns, setColumns] = React.useState<
    { name: string; type: string; label: string }[]
  >([]);

  React.useEffect(() => {
    (async () => {
      const fetchedColumns = await fetchColumns(modelname);
      setColumns(fetchedColumns);
    })();
  }, [modelname]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, console.log)}
        className="flex flex-col gap-4"
      >
        {columns.map((column, index) => (
          <LabelInputContainer key={index}>
            <FormField
              control={form.control}
              name={column.name as Path<T>}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{column.label}</FormLabel>
                  <FormControl className="flex-grow">
                    {(() => {
                      switch (column.name) {
                        case 'isAdmin':
                          return (
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          );
                        case 'password':
                          return <PasswordInput {...field} />;
                        case 'resultat_recharge':
                          return (
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="capitalize">
                                  <SelectValue placeholder="Select a label" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectGroup>
                                  {resultatRechargeEnum.options.map((item) => (
                                    <SelectItem
                                      key={item}
                                      value={item}
                                      className="capitalize"
                                    >
                                      {item}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          );
                      }
                      switch (column.type) {
                        case 'date':
                          return (
                            <Input
                              {...field}
                              type="datetime-local"
                              value={
                                field.value
                                  ? new Date(field.value as string)
                                      .toISOString()
                                      .slice(0, 16)
                                  : ''
                              }
                            />
                          );
                        case 'number':
                          return (
                            <Input
                              {...field}
                              type="number"
                              value={String(field.value) ?? ''}
                            />
                          );
                        default:
                          return (
                            <Input
                              {...field}
                              value={String(field.value) ?? ''}
                            />
                          );
                      }
                    })()}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </LabelInputContainer>
        ))}
        {children}
      </form>
    </Form>
  );
}
