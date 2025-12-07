'use server';

import prisma from '@/lib/prisma';
import { ResultatRechargeEnum } from '@prisma/client';

export async function getSuccessfulReclamations() {
  const reclamations = await prisma.reclamation.findMany({
    select: { resultat_recharge: true },
  });

  // Filter successful reclamations
  const successfulReclamations = reclamations.filter(
    (reclamation) =>
      reclamation.resultat_recharge === ResultatRechargeEnum.Traite,
  );

  const totalReclamationsCount = reclamations.length;
  const totalSuccessfulReclamationsCount = successfulReclamations.length;

  return {
    okReclamations: totalSuccessfulReclamationsCount,
    totalReclamations: totalReclamationsCount,
  };
}

export async function getUsersWithReclamations() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      _count: {
        select: {
          reclamations: true,
        },
      },
      reclamations: {
        select: {
          resultat_recharge: true,
        },
        where: {
          resultat_recharge: ResultatRechargeEnum.Traite,
        },
      },
    },
  });

  const formattedUsers = users.map((user) => ({
    id: user.id,
    email: user.email,
    totalReclamations: user._count.reclamations,
    okReclamations: user.reclamations.length,
  }));

  return formattedUsers;
}
