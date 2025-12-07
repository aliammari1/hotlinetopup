'use client';
import * as React from 'react';
import { Button } from './button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form';
import LabelInputContainer from './LabelInputContainer';
import { Input } from './input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getZodDefaultValues } from '@/lib/utils';
import { createReclamation } from '@/actions/users/create-action';
import { ReclamationSchema, reclamationSchema } from '@/lib/zod';
import { BASE_URL } from '@/constants';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog';

type ClientGenericFormProps = {
  columns: { name: string; type: string; label: string }[];
  carteRechargeColumns: { name: string; type: string; label: string }[];
};

const ClientGenericForm = ({
  columns,
  carteRechargeColumns,
}: ClientGenericFormProps) => {
  const form = useForm<ReclamationSchema>({
    resolver: zodResolver(reclamationSchema),
    defaultValues: getZodDefaultValues(reclamationSchema),
  });

  const [carteRechargeData, setCarteRechargeData] = React.useState<Record<
    string,
    any
  > | null>(null);
  const [open, setOpen] = React.useState(false);
  const handleCreateForm = React.useCallback(
    async (values: ReclamationSchema) => {
      console.log(values);
      const reclamation = { ...values };
      await createReclamation(reclamation, '/');
    },
    [],
  );

  const handleFetchCarteRechargeData = React.useCallback(async (id: string) => {
    try {
      const response = await fetch(`${BASE_URL}/api/cartederecharge?id=${id}`);
      const data = await response.json();
      setCarteRechargeData(data);
      setOpen(!data.error);
    } catch (error) {
      console.error('Failed to fetch carte recharge data:', error);
      setOpen(false);
    }
  }, []);

  return (
    <Form {...form}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          form.handleSubmit(handleCreateForm, (obj) => {
            console.log({ ...obj });
          })(event);
        }}
      >
        <div className="grid gap-4 py-4">
          {columns.map((column, colIndex) => (
            <LabelInputContainer key={colIndex}>
              <FormField
                control={form.control}
                name={column.name as keyof typeof reclamationSchema.shape}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="capitalize">{column.label}</FormLabel>
                    <FormControl>
                      {(() => {
                        console.log(column.type, column.name);
                        switch (column.type) {
                          case 'string':
                            return (
                              <Input
                                {...field}
                                value={(field.value as string) ?? ''}
                              />
                            );
                          case 'int':
                            return (
                              <Input
                                {...field}
                                type="number"
                                value={(field.value as string) ?? ''}
                              />
                            );
                          default:
                            return (
                              <Input
                                {...field}
                                value={(field.value as string) ?? ''}
                              />
                            );
                        }
                      })()}
                    </FormControl>
                    {column.name === 'numero_serie' && (
                      <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                          <Button
                            type="button"
                            onClick={() => {
                              handleFetchCarteRechargeData(
                                field.value as string,
                              ).catch((error) => {
                                console.error(
                                  'Failed to fetch carte recharge data:',
                                  error,
                                );
                              });
                            }}
                          >
                            View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-h-screen overflow-y-scroll sm:max-w-[425px]">
                          <DialogHeader>
                            <DialogTitle>Edit profile</DialogTitle>
                            <DialogDescription>
                              Make changes to your profile here. Click save when
                              you&apos;re done.
                            </DialogDescription>
                          </DialogHeader>
                          <form
                            onSubmit={(event) => {
                              event.preventDefault();
                            }}
                            className="flex flex-col gap-4"
                          >
                            {carteRechargeColumns.map(
                              (carteColumn, carteIndex) => (
                                <LabelInputContainer key={carteIndex}>
                                  <FormField
                                    name={carteColumn.name}
                                    render={({ field: carteField }) => (
                                      <FormItem>
                                        <FormLabel>
                                          {carteColumn.label}
                                        </FormLabel>
                                        <FormControl>
                                          <Input
                                            {...carteField}
                                            value={String(
                                              carteRechargeData?.[
                                                carteColumn.name
                                              ] ?? '',
                                            )}
                                            disabled
                                          />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                </LabelInputContainer>
                              ),
                            )}
                          </form>
                          <DialogFooter>
                            <DialogClose asChild>
                              <Button type="button" variant="outline">
                                Close
                              </Button>
                            </DialogClose>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </LabelInputContainer>
          ))}
        </div>
        <Button type="submit" className="w-full">
          Save changes
        </Button>
      </form>
    </Form>
  );
};

export default ClientGenericForm;
