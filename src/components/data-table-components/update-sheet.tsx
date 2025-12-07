'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  carteRechargeSchema,
  reclamationSchema,
  resultatRechargeEnum,
  userSchema,
} from '@/lib/zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { z, ZodObject } from 'zod';
import { updateItem } from '@/actions/users/update-action';
import { getZodDefaultValues } from '@/lib/utils';
import { modelWithId } from '@/constants';
import { usePathname } from 'next/navigation';
import LabelInputContainer from '@/components/ui/LabelInputContainer';
import { Input } from '@/components/ui/input';
import { Prisma } from '@prisma/client';
import { getCols } from '@/lib/db';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Switch } from '../ui/switch';
import { PasswordInput } from '../ui/password-input';

interface UpdateSheetProps<T>
  extends React.ComponentPropsWithRef<typeof Sheet> {
  item: T;
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge;
}

interface Schema extends ZodObject<any, any, any, any, any> {}

export function UpdateSheet<T extends modelWithId>({
  item,
  modelname,
  ...props
}: UpdateSheetProps<T>) {
  const pathname = usePathname();
  const columns = getCols(modelname);
  let cols: { name: string; type: string; label: string }[];
  const [isUpdatePending, startUpdateTransition] = React.useTransition();
  switch (modelname) {
    case Prisma.ModelName.User:
      cols = columns.filter(
        (column) =>
          ![
            'created_at',
            'updated_at',
            'desactivated_at',
            'id',
            'sessions',
            'reclamations',
            'password',
          ].includes(column.name),
      );
      break;
    case Prisma.ModelName.Reclamation:
      cols = columns.filter(
        (column) =>
          !['id', 'id_user', 'user', 'carterecharge'].includes(column.name),
      );
      break;
    case Prisma.ModelName.Carterecharge:
      cols = columns.filter(
        (column) => !['id', 'reclamations'].includes(column.name),
      );
      break;
  }
  let schema: Schema;

  switch (modelname) {
    case Prisma.ModelName.User:
      schema = userSchema;
      break;
    case Prisma.ModelName.Reclamation:
      schema = reclamationSchema;
      break;
    case Prisma.ModelName.Carterecharge:
      schema = carteRechargeSchema;
      break;
    default:
      throw new Error('Unsupported model name');
  }

  const zodDefaultValues = React.useMemo(
    () => getZodDefaultValues(schema, [], item),
    [schema, item],
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: zodDefaultValues,
  });

  React.useEffect(() => {
    form.reset(zodDefaultValues);
  }, [item, form, zodDefaultValues]);

  function onSubmit(input: z.infer<typeof schema>) {
    startUpdateTransition(async () => {
      const { error } = await updateItem<T>(
        modelname,
        input,
        item.id,
        pathname,
      );

      if (error) {
        toast.error(error);
        return;
      }

      form.reset();
      props.onOpenChange?.(false);
      toast.success('Task updated');
    });
  }

  return (
    <Sheet {...props}>
      <SheetContent className="flex max-h-screen flex-col gap-6 overflow-y-scroll sm:max-w-md">
        <SheetHeader className="text-left">
          <SheetTitle>Update task</SheetTitle>
          <SheetDescription>
            Update the task details and save the changes
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            {cols?.map((column, index) => (
              <LabelInputContainer key={index}>
                <FormField
                  control={form.control}
                  name={column.name}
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
                                      {resultatRechargeEnum.options.map(
                                        (item) => (
                                          <SelectItem
                                            key={item}
                                            value={item}
                                            className="capitalize"
                                          >
                                            {item}
                                          </SelectItem>
                                        ),
                                      )}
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
                            case 'int':
                            case 'float':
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
            <SheetFooter className="gap-2 pt-2 sm:space-x-0">
              <SheetClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </SheetClose>
              <Button disabled={isUpdatePending}>Save</Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
