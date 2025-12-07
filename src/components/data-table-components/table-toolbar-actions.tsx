'use client';
import * as React from 'react';
import { UploadIcon } from '@radix-ui/react-icons';
import { type Table } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { CreateDialog } from './create-dialog';
import { modelWithId } from '@/constants';
import { Prisma } from '@prisma/client';
import { useMediaQuery } from '@/hooks/use-media-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { importExcelToDatabase } from '@/actions/action-utils';
import { toast } from 'sonner';

interface TableToolbarActionsProps<T extends modelWithId> {
  table: Table<T>;
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge;
}

export function TableToolbarActions<T extends modelWithId>({
  table,
  modelname,
}: TableToolbarActionsProps<T>) {
  const [open, setOpen] = React.useState(false);
  const [isPendingImport, startTransitionImport] = React.useTransition();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event?.target?.files?.[0];
    if (file) {
      const isExcelOrCsvFile =
        file.type === 'application/vnd.ms-excel' ||
        file.type ===
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.type === 'text/csv';
      if (!isExcelOrCsvFile) {
        toast.error(
          'Format de fichier invalide. Veuillez sélectionner un fichier Excel ou CSV.',
        );
      }
    }
  };

  const handleFileSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.target as HTMLFormElement);
    if (formData) {
      startTransitionImport(() => {
        toast.promise(
          importExcelToDatabase<T>(formData, {
            excludeColumns: ['actions', 'select'],
          }),
          {
            loading: 'Importation en cours...',
            success: () => {
              window.location.reload();
              return 'Données importées avec succès';
            },
            error: (error) => `Erreur lors de l'importation: ${error}`,
          },
        );
      });
    }
  };

  const isDesktop = useMediaQuery('(min-width: 768px)');

  return (
    <div className="flex items-center gap-2">
      <CreateDialog<T> modelname={modelname} />
      {Prisma.ModelName.Carterecharge === modelname ? (
        isDesktop ? (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <UploadIcon className="mr-2 size-4" aria-hidden="true" />
                Importer une fichier Excel ou CSV
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Importer une fichier Excel ou CSV</DialogTitle>
                <DialogDescription>
                  Importez votre feuille de calcul ici
                </DialogDescription>
              </DialogHeader>
              <form
                className="grid items-start gap-4"
                onSubmit={handleFileSubmit}
              >
                <div className="grid gap-2">
                  <Label htmlFor="spreadsheet">Feuille de calcul</Label>
                  <Input
                    type="file"
                    id="spreadsheet"
                    name="spreadsheet"
                    onChange={handleFileChange}
                  />
                </div>
                <Button type="submit" disabled={isPendingImport}>
                  {isPendingImport ? 'Importation...' : 'Importer'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        ) : (
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger asChild>
              <Button variant="outline" size="sm">
                <UploadIcon className="mr-2 size-4" aria-hidden="true" />
                Importer une fichier Excel ou CSV
              </Button>
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader className="text-left">
                <DrawerTitle>Importer une fichier Excel ou CSV</DrawerTitle>
                <DrawerDescription>
                  Importez votre feuille de calcul ici
                </DrawerDescription>
              </DrawerHeader>
              <form
                className="grid items-start gap-4 px-4"
                onSubmit={handleFileSubmit}
              >
                <div className="grid gap-2">
                  <Label htmlFor="spreadsheet">Feuille de calcul</Label>
                  <Input
                    type="file"
                    id="spreadsheet"
                    name="spreadsheet"
                    onChange={handleFileChange}
                  />
                </div>
                <Button type="submit" disabled={isPendingImport}>
                  {isPendingImport ? 'Importation...' : 'Importer'}
                </Button>
              </form>
              <DrawerFooter className="pt-2">
                <DrawerClose asChild>
                  <Button variant="outline">Annuler</Button>
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        )
      ) : null}
    </div>
  );
}
