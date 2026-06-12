/**
 * Small, deterministic seed for CI / e2e (and the public demo). Unlike the
 * heavy `seed.ts` (millions of rows), this creates exactly:
 *   - one admin user  (matricule 10001 / password "password123")
 *   - one client user (matricule 10002 / password "password123")
 *   - a couple of recharge cards and a linked reclamation
 *
 * Credentials are intentionally well-known seeded demo creds, not secrets.
 */
import { hash } from '@node-rs/argon2';

import prisma from '../src/lib/prisma';

const PASSWORD_CONFIG = {
  memoryCost: 19456,
  timeCost: 2,
  outputLen: 32,
  parallelism: 1,
};

async function main() {
  const password = await hash('password123', PASSWORD_CONFIG);

  await prisma.reclamation.deleteMany();
  await prisma.carterecharge.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.create({
    data: {
      id: 10001,
      email: 'admin@hotlinetopup.tn',
      nom: 'Admin',
      prenom: 'Demo',
      password,
      isAdmin: true,
      created_at: new Date(),
      updated_at: new Date(),
    },
  });

  await prisma.user.create({
    data: {
      id: 10002,
      email: 'client@hotlinetopup.tn',
      nom: 'Client',
      prenom: 'Demo',
      password,
      isAdmin: false,
      created_at: new Date(),
      updated_at: new Date(),
    },
  });

  await prisma.carterecharge.createMany({
    data: [
      {
        numero_serie: '10000001',
        code_recharge: 'CODE-0001',
        destinationMSISDN: 21698765432,
        usage_date: new Date('2024-06-01'),
        voucher_status: 'Used',
        montant: 50,
      },
      {
        numero_serie: '10000002',
        code_recharge: 'CODE-0002',
        destinationMSISDN: 21612345678,
        usage_date: new Date('2024-06-05'),
        voucher_status: 'Unused',
        montant: 20,
      },
    ],
  });

  await prisma.reclamation.create({
    data: {
      id_user: 10002,
      msisdn_client: '21612345678',
      numero_serie: '10000001',
      resultat_recharge: 'NonTraite',
    },
  });

  console.log(
    'CI seed complete: admin@/client@ users, 2 cards, 1 reclamation.',
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
