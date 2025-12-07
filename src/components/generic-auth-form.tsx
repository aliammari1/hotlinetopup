'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import LabelInputContainer from '@/components/ui/LabelInputContainer';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { loginSchema } from '@/lib/zod';
import { login, validateRequest } from '@/actions/auth-action';
import { getZodDefaultValues } from '@/lib/utils';
import { toast } from 'sonner';
import { PasswordInput } from './ui/password-input';
import BottomGradient from './ui/BottomGradient';

type GenericFormProps = {
  columns: { name: string; type: string; label: string }[];
  excludedColumns: string[];
};

const GenericAuthForm = ({ columns, excludedColumns }: GenericFormProps) => {
  const [isPending, startTransition] = React.useTransition();
  const router = useRouter();
  const onSubmit = React.useCallback(
    async (values: z.infer<typeof loginSchema>): Promise<void> => {
      const user = {
        ...values,
      };
      const { error } = await login(user);
      if (error) {
        toast.error(error);
      } else {
        const { user } = await validateRequest();
        if (user) {
          if (user?.isAdmin) router.push('/dashboard/users');
          router.push('/');
        }
      }
    },
    [router],
  );

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: getZodDefaultValues(loginSchema, excludedColumns, undefined),
  });

  const handleSubmit = React.useCallback(
    async (values: any) => {
      startTransition(async () => {
        toast.promise(onSubmit(values), {
          loading: 'Submitting...',
          success: 'Success!',
          error: 'An error occurred',
        });
      });
    },
    [onSubmit],
  );

  return (
    <div className="flex h-screen w-screen items-center justify-center">
      <div className="mx-auto w-full max-w-[520px] rounded-none bg-white p-4 shadow-input dark:bg-black md:rounded-2xl md:p-8">
        <div className="flex flex-col items-center justify-center text-center">
          <h1 className="text-2xl font-bold text-red-600">
            Système des Recharges Convergentes
          </h1>
          <p className="mt-2 flex max-w-sm flex-col content-center items-center justify-center gap-3 text-sm font-bold text-neutral-600 dark:text-neutral-300">
            <span className="text-blue-500">
              Application de gestion des reclamations clients
            </span>
            <span className="text-lg text-green-500">
              Consultation des details d&apos;une carte de recharge
            </span>
          </p>
        </div>
        <Form {...form}>
          <form
            className="my-8 flex flex-col items-center"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            {columns.map((column, index) => (
              <LabelInputContainer key={index} className="mb-4 w-full max-w-md">
                <FormField
                  control={form.control}
                  name={column.name as keyof typeof loginSchema.shape}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{column.label}</FormLabel>
                      <FormControl>
                        {(() => {
                          switch (column.name) {
                            case 'password':
                              return (
                                <PasswordInput
                                  {...field}
                                  className="max-w-full"
                                />
                              );
                            default:
                              return (
                                <Input
                                  {...field}
                                  value={field.value ? String(field.value) : ''}
                                  className="max-w-full"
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
            <Button
              className="group/btn relative block h-10 w-full max-w-md rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium capitalize text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_var(--zinc-800)_inset,0px_-1px_0px_0px_var(--zinc-800)_inset]"
              type="submit"
              aria-disabled={isPending}
              disabled={isPending}
            >
              {isPending ? 'Loading...' : 'login'}
              <BottomGradient />
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default GenericAuthForm;
