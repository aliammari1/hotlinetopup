'use server';

import { hash } from '@node-rs/argon2';
import { revalidatePath } from 'next/cache';
// import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { Carterecharge, Prisma, User } from '@prisma/client';
import { validateRequest } from '../auth-action';
import { CarteRechargeSchema, ReclamationSchema, UserSchema } from '@/lib/zod';

export const createUser = async (
  user: Prisma.UserCreateInput,
  pathname: string,
) => {
  'use server';

  try {
    const email = user.email;
    // username must be between 4 ~ 31 characters, and only consists of lowercase letters, 0-9, -, and _
    // keep in mind some database (e.g. mysql) are case insensitive
    if (
      typeof email !== 'string' ||
      email.length < 3 ||
      email.length > 31 ||
      !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/g.test(email)
    ) {
      return {
        error: 'Invalid email',
      };
    }

    const password = user.password;
    if (
      typeof password !== 'string' ||
      password.length < 6 ||
      password.length > 255
    ) {
      return {
        error: 'Invalid password',
      };
    }

    const passwordHash = await hash(password, {
      // recommended minimum parameters
      memoryCost: 19456,
      timeCost: 2,
      outputLen: 32,
      parallelism: 1,
    });
    const userId = Math.random() * 10000; // 16 characters long

    // TODO: check if username is already used
    await prisma.user.create({
      data: {
        ...user,
        id: userId,
        email,
        password: passwordHash,
      },
    });
  } catch (error) {
    console.log(error);
  }
  revalidatePath(pathname);
  //  redirect(pathname);
};

export const createReclamation = async (
  Reclamation: ReclamationSchema,
  pathname: string,
) => {
  'use server';
  let rec;
  try {
    const { user } = await validateRequest();
    if (!user) return;
    rec = await prisma.reclamation.create({
      data: {
        ...Reclamation,
        msisdn_client: String(Reclamation.msisdn_client),
        id_user: user.id,
        date_reclamation: new Date(),
      },
    });
  } catch (error) {
    console.log(error);
  }
  console.log(rec);
  revalidatePath(pathname);
  //  redirect(pathname);
};

export const createCarteDeRecharge = async (
  CarteDeRecharge: Prisma.CarterechargeCreateInput,
  pathname: string,
) => {
  'use server';
  try {
    await prisma.carterecharge.create({
      data: CarteDeRecharge,
    });
  } catch (error) {
    console.log(error);
  }
  revalidatePath(pathname);
  //  redirect(pathname);
};

export const createItem = async <T>(
  modelname:
    | typeof Prisma.ModelName.User
    | typeof Prisma.ModelName.Reclamation
    | typeof Prisma.ModelName.Carterecharge,
  values: UserSchema | ReclamationSchema | CarteRechargeSchema,
  pathname: string,
): Promise<{ error?: string }> => {
  'use server';
  try {
    switch (modelname) {
      case Prisma.ModelName.User:
        await createUser(values as User, pathname);
        break;
      case Prisma.ModelName.Reclamation:
        await createReclamation(values as ReclamationSchema, pathname);
        break;
      case Prisma.ModelName.Carterecharge:
        await createCarteDeRecharge(values as Carterecharge, pathname);
        break;
    }
  } catch (error) {
    return { error: `unable to create ${modelname}: ${error}` };
  }
  return {};
};
