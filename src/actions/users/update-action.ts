'use server';

import { revalidatePath } from 'next/cache';
// import { redirect } from 'next/navigation';

import prisma from '@/lib/prisma';
import { Carterecharge, Prisma, Reclamation, User } from '@prisma/client';

const updateUser = async (user: User, id: number, pathname: string) => {
  'use server';
  try {
    const updatedItem = await prisma.user.update({
      where: {
        id,
      },
      data: user,
    });
    console.log(updatedItem);
  } catch (err) {
    console.log(err);
  }
  revalidatePath(pathname);
  // redirect(pathname);
};

const updateReclamation = async (
  reclamation: Reclamation,
  id: number,
  pathname: string,
) => {
  'use server';
  try {
    console.log('ID:', id);
    console.log('Reclamation:', reclamation);

    const existingItem = await prisma.reclamation.findUnique({
      where: { id },
    });
    console.log('Existing item:', existingItem);

    if (!existingItem) {
      throw new Error(`Item with ID ${id} does not exist.`);
    }

    const updatedItem = await prisma.reclamation.update({
      where: {
        id,
      },
      data: {
        date_reclamation: reclamation.date_reclamation,
        msisdn_client: reclamation.msisdn_client,
        resultat_recharge: reclamation.resultat_recharge,
      },
    });
    console.log('Updated item:', updatedItem);
  } catch (error) {
    console.error('Error updating item:', error);
  }
  revalidatePath(pathname);
  // redirect(pathname);
};

const updateCarteDeRecharge = async (
  carteDeRecharge: Carterecharge,
  id: number,
  pathname: string,
) => {
  'use server';
  try {
    const updatedItem = await prisma.carterecharge.update({
      where: {
        id,
      },
      data: carteDeRecharge,
    });
    console.log(updatedItem);
  } catch (err) {
    console.log(err);
  }
  revalidatePath(pathname);
  // redirect(pathname);
};

export const updateItem = async <T>(
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge,
  values: T,
  id: number,
  pathname: string,
): Promise<{ error?: string }> => {
  'use server';
  try {
    switch (modelname) {
      case Prisma.ModelName.User:
        await updateUser(values as User, id, pathname);
        break;
      case Prisma.ModelName.Reclamation:
        await updateReclamation(values as Reclamation, id, pathname);
        break;
      case Prisma.ModelName.Carterecharge:
        await updateCarteDeRecharge(values as Carterecharge, id, pathname);
        break;
    }
  } catch (error) {
    return { error: `unable to create ${modelname}` };
  }
  return {};
};
