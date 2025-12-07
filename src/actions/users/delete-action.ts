// 'use server';

// import { revalidatePath } from 'next/cache';
// // import { redirect } from 'next/navigation';

// import prisma from '@/lib/prisma';
// import { Prisma } from '@prisma/client';

// export const deleteUser = async (id: number, pathname: string) => {
//   'use server';
//   if (id)
//     await prisma.user.delete({
//       where: {
//         id,
//       },
//     });
//   revalidatePath(pathname);
//   // redirect(pathname);
// };

// export const deleteReclamation = async (id: number, pathname: string) => {
//   'use server';
//   if (id)
//     await prisma.reclamation.delete({
//       where: {
//         id,
//       },
//     });
//   revalidatePath(pathname);
//   // redirect(pathname);
// };

// export const deleteCarteDeRecharge = async (id: number, pathname: string) => {
//   'use server';
//   if (id)
//     await prisma.carterecharge.delete({
//       where: {
//         id,
//       },
//     });
//   revalidatePath(pathname);
//   // redirect(pathname);
// };

// export const deleteItem = async (
//   modelname:
//     | typeof Prisma.ModelName.User
//     | typeof Prisma.ModelName.Reclamation
//     | typeof Prisma.ModelName.Carterecharge,
//   id: number,
//   pathname: string,
// ): Promise<{ error?: string }> => {
//   'use server';
//   try {
//     switch (modelname) {
//       case Prisma.ModelName.User:
//         await deleteUser(id, pathname);
//         break;
//       case Prisma.ModelName.Reclamation:
//         await deleteReclamation(id, pathname);
//         break;
//       case Prisma.ModelName.Carterecharge:
//         await deleteCarteDeRecharge(id, pathname);
//         break;
//     }
//   } catch (error) {
//     return { error: `unable to create ${modelname}: ${error}` };
//   }
//   return {};
// };
