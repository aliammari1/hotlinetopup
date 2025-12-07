'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { PlusIcon, ReloadIcon } from '@radix-ui/react-icons';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { useMediaQuery } from '@/hooks/use-media-query';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

import { CreateForm } from './create-form';
import {
  CarteRechargeSchema,
  carteRechargeSchema,
  ReclamationSchema,
  reclamationSchema,
  UserSchema,
  userSchema,
} from '@/lib/zod';
import { createItem } from '@/actions/users/create-action';
import { usePathname } from 'next/navigation';
import { getZodDefaultValues } from '@/lib/utils';
import { Prisma } from '@prisma/client';
import { z, ZodObject } from 'zod';

interface Schema extends ZodObject<any, any, any, any, any> {}

const getSchema = (
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge,
): Schema => {
  switch (modelname) {
    case Prisma.ModelName.User:
      return userSchema;
    case Prisma.ModelName.Reclamation:
      return reclamationSchema;
    case Prisma.ModelName.Carterecharge:
      return carteRechargeSchema;
    default:
      throw new Error('Unknown model name');
  }
};

type CreateDialogProps = {
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge;
};

export function CreateDialog<T>({ modelname }: CreateDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [isCreatePending, startCreateTransition] = React.useTransition();
  const isDesktop = useMediaQuery('(min-width: 640px)');
  const pathname = usePathname();
  const schema = getSchema(modelname);
  let columnsToExclude: string[] = [];
  switch (modelname) {
    case Prisma.ModelName.User:
      columnsToExclude = [
        'id',
        'created_at',
        'updated_at',
        'desactivated_at',
        'isAdmin',
      ];
      break;
    case Prisma.ModelName.Reclamation:
      columnsToExclude = ['id'];
      break;
    case Prisma.ModelName.Carterecharge:
      columnsToExclude = ['id'];
      break;
  }
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: getZodDefaultValues(schema, columnsToExclude),
  });

  function onSubmit(input: any) {
    startCreateTransition(async () => {
      console.log('creating...');
      const { error } = await createItem<T>(modelname, input, pathname);
      console.log(error);
      if (error) {
        toast.error(error);
        return;
      }

      form.reset();
      setOpen(false);
      toast.success(`${modelname} created`);
    });
  }

  if (isDesktop)
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <PlusIcon className="mr-2 size-4" aria-hidden="true" />
            New {modelname}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-screen overflow-y-scroll">
          <DialogHeader>
            <DialogTitle>Create {modelname}</DialogTitle>
            <DialogDescription>
              Fill in the details below to create a new {modelname}.
            </DialogDescription>
          </DialogHeader>
          {(() => {
            switch (modelname) {
              case Prisma.ModelName.Reclamation:
                return (
                  <CreateForm<ReclamationSchema>
                    modelname={modelname}
                    form={form}
                    onSubmit={onSubmit}
                  >
                    <DialogFooter className="gap-2 pt-2 sm:space-x-0">
                      <DialogClose asChild>
                        <Button type="button" variant="outline">
                          Cancel
                        </Button>
                      </DialogClose>
                      <Button disabled={isCreatePending}>
                        {isCreatePending && (
                          <ReloadIcon
                            className="mr-2 size-4 animate-spin"
                            aria-hidden="true"
                          />
                        )}
                        Create
                      </Button>
                    </DialogFooter>
                  </CreateForm>
                );
              case Prisma.ModelName.User:
                return (
                  <CreateForm<UserSchema>
                    modelname={modelname}
                    form={form}
                    onSubmit={onSubmit}
                  >
                    <DialogFooter className="gap-2 pt-2 sm:space-x-0">
                      <DialogClose asChild>
                        <Button type="button" variant="outline">
                          Cancel
                        </Button>
                      </DialogClose>
                      <Button disabled={isCreatePending}>
                        {isCreatePending && (
                          <ReloadIcon
                            className="mr-2 size-4 animate-spin"
                            aria-hidden="true"
                          />
                        )}
                        Create
                      </Button>
                    </DialogFooter>
                  </CreateForm>
                );
              case Prisma.ModelName.Carterecharge:
                return (
                  <CreateForm<CarteRechargeSchema>
                    modelname={modelname}
                    form={form}
                    onSubmit={onSubmit}
                  >
                    <DialogFooter className="gap-2 pt-2 sm:space-x-0">
                      <DialogClose asChild>
                        <Button type="button" variant="outline">
                          Cancel
                        </Button>
                      </DialogClose>
                      <Button disabled={isCreatePending}>
                        {isCreatePending && (
                          <ReloadIcon
                            className="mr-2 size-4 animate-spin"
                            aria-hidden="true"
                          />
                        )}
                        Create
                      </Button>
                    </DialogFooter>
                  </CreateForm>
                );
            }
          })()}
        </DialogContent>
      </Dialog>
    );

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="outline" size="sm">
          <PlusIcon className="mr-2 size-4" aria-hidden="true" />
          New {modelname}
        </Button>
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Create {modelname}</DrawerTitle>
          <DrawerDescription>
            Fill in the details below to create a new {modelname}.
          </DrawerDescription>
        </DrawerHeader>
        <CreateForm<UserSchema>
          modelname={modelname}
          form={form}
          onSubmit={onSubmit}
        >
          <DrawerFooter className="gap-2 sm:space-x-0">
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
            <Button disabled={isCreatePending}>
              {isCreatePending && (
                <ReloadIcon
                  className="mr-2 size-4 animate-spin"
                  aria-hidden="true"
                />
              )}
              Create
            </Button>
          </DrawerFooter>
        </CreateForm>
      </DrawerContent>
    </Drawer>
  );
}
