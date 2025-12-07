import { getCols } from '@/lib/db';
import ClientGenericForm from '@/components/ui/client-generic-form';
import { Prisma } from '@prisma/client';
import React, { Suspense } from 'react';

export default async function Home() {
  const modelname = Prisma.ModelName.Reclamation;
  const columns = getCols(modelname).filter((col) =>
    ['msisdn_client', 'numero_serie', 'resultat_recharge'].includes(col.name),
  );
  const carteRechargeColumns = getCols(Prisma.ModelName.Carterecharge);
  return (
    <>
      <div className="mx-auto flex w-full max-w-screen-md flex-col rounded-none bg-white p-4 shadow-input dark:bg-black md:rounded-2xl md:p-8">
        <div className="flex w-full flex-col items-center">
          <h1 className="text-2xl font-bold text-red-600">
            Systeme de Recharge Convergent
          </h1>
          <p className="mt-2 flex max-w-sm flex-col content-center items-center justify-center gap-3 text-sm font-bold text-neutral-600 dark:text-neutral-300">
            <span className="text-blue-500">
              {' '}
              Application de gestion des reclamations client
            </span>
            <span className="text-lg text-green-500">
              Details d&apos;une carte de recharge
            </span>
          </p>
        </div>
        <Suspense fallback={<div>Loading...</div>}>
          <ClientGenericForm
            carteRechargeColumns={carteRechargeColumns}
            columns={columns}
          />
        </Suspense>
      </div>
    </>
  );
}
