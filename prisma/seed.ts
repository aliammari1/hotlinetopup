import { resultatRechargeEnum } from '../src/lib/zod';
import prisma from '../src/lib/prisma';
import * as faker from '@faker-js/faker';
import { hash } from '@node-rs/argon2';

// (async () => {
//   await prisma.$connect();
//   console.log('Deleting reclamations...');
//   await prisma.reclamation.deleteMany();
//   console.log('Reclamations deleted.');

//   console.log('Deleting carte recharges...');
//   await prisma.carterecharge.deleteMany();
//   console.log('Carte recharges deleted.');

//   console.log('Deleting users...');
//   await prisma.user.deleteMany();
//   console.log('Users deleted.');

//   console.log('Deleting sessions...');
//   await prisma.session.deleteMany();
//   console.log('Sessions deleted.');
//   const password = await hash('password');
//   await prisma.user.create({
//     data: {
//       id: 10001,
//       email: 'test.client@hotlinetopup.tn',
//       nom: 'test',
//       prenom: 'test',
//       adresse: faker.faker.location.streetAddress(),
//       password,
//       residence_administrative: faker.faker.location.city(),
//       mobile: '99112001',
//       isAdmin: false,
//       created_at: new Date(),
//       updated_at: new Date(),
//     },
//   });
//   await prisma.user.create({
//     data: {
//       id: 10002,
//       email: 'test.test.test@hotlinetopup.tn',
//       nom: 'test',
//       prenom: 'test',
//       adresse: faker.faker.location.streetAddress(),
//       password,
//       residence_administrative: faker.faker.location.city(),
//       mobile: '99112001',
//       isAdmin: true,
//       created_at: new Date(),
//       updated_at: new Date(),
//     },
//   });
// })();

async function seedDatabase() {
  const totalUsers = 100;
  const totalReclamations = 1000000;
  const totalCarteRecharges = 1000000;
  const batchSize = 10000;
  try {
    console.log('Deleting reclamations...');
    await prisma.reclamation.deleteMany();
    console.log('Reclamations deleted.');

    console.log('Deleting carte recharges...');
    await prisma.carterecharge.deleteMany();
    console.log('Carte recharges deleted.');

    // console.log('Deleting users...');
    // await prisma.user.deleteMany();
    // console.log('Users deleted.');

    // console.log('Deleting sessions...');
    // await prisma.session.deleteMany();
    // console.log('Sessions deleted.');

    const password = await hash('password');
    for (let i = 0; i < totalUsers; i += batchSize) {
      console.log(`Seeding ${i} of ${totalUsers} users...`);
      const data = Array.from({ length: batchSize }).map(() => {
        return {
          id: faker.faker.number.int({ min: 10000, max: 99999 }),
          email: faker.faker.internet.email(),
          nom: faker.faker.person.lastName(),
          prenom: faker.faker.person.firstName(),
          adresse: faker.faker.location.streetAddress(),
          password,
          residence_administrative: faker.faker.location.city(),
          mobile: faker.faker.phone.number(),
          isAdmin: false,
          created_at: new Date(),
          updated_at: new Date(),
          // desactivated_at: new Date(),
        };
      });
      await prisma.user.createMany({
        data,
        skipDuplicates: true,
      });
      console.log(`Seeded ${i + batchSize} users.`);
    }

    const users = await prisma.user.findMany({ select: { id: true } });
    console.log('Fetched users for seeding carte recharges.');

    for (let i = 0; i < totalCarteRecharges; i += batchSize) {
      console.log(`Seeding ${i} of ${totalCarteRecharges} carte recharges...`);
      const carteRecharges = Array.from({ length: batchSize }).map(() => {
        return {
          code_recharge: String(faker.faker.number.bigInt({ max: 999999999 })),
          numero_serie: String(
            faker.faker.number.int({
              min: 1,
              max: 2147483647,
            }),
          ),
          destinationMSISDN: faker.faker.number.int({
            min: 10000000,
            max: 99999999,
          }),
          usage_date: faker.faker.date.recent(),
          voucher_status: faker.faker.helpers.arrayElement(['Used', 'Unused']),
          montant: faker.faker.number.float({ min: 1, max: 1000 }),
        };
      });
      await prisma.carterecharge.createMany({
        data: carteRecharges,
        skipDuplicates: true,
      });
      console.log(`Seeded ${i + batchSize} carte recharges.`);
    }

    const carteRecharges = await prisma.carterecharge.findMany({
      select: { numero_serie: true },
    });
    console.log('Fetched carte recharges for seeding reclamations.');

    for (let i = 0; i < totalReclamations; i += batchSize) {
      console.log(`Seeding ${i} of ${totalReclamations} reclamations...`);
      const data = Array.from({ length: batchSize }).map(() => {
        return {
          date_reclamation: faker.faker.date.between({
            from: new Date('2024-01-01'),
            to: new Date('2024-12-31'),
          }),
          id_user: faker.faker.helpers.arrayElement([...users]).id,
          msisdn_client: faker.faker.number
            .int({
              min: 10000000,
              max: 99999999,
            })
            .toString(),
          numero_serie: faker.faker.helpers.arrayElement([...carteRecharges])
            .numero_serie,
          resultat_recharge: faker.faker.helpers.arrayElement(
            resultatRechargeEnum.options,
          ),
        };
      });
      await prisma.reclamation.createMany({
        data,
        skipDuplicates: true,
      });
      console.log(`Seeded ${i + batchSize} reclamations.`);
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedDatabase();
