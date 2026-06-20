import { PrismaClient } from '@prisma/client';

// Seeds a few demo users so a fresh deploy isn't empty. Idempotent: upsert by
// email, and restore (un-soft-delete) on re-run so the result is deterministic.
// NOTE: the admin LOGIN credential is seeded from env (ADMIN_EMAIL/PASSWORD),
// not from this table — these are just sample User records.
const prisma = new PrismaClient();

const users = [
  {
    name: 'Asha Rao',
    email: 'asha@example.com',
    primaryMobile: '9876543210',
    aadhaar: '234123412346',
    pan: 'ABCDE1234F',
    dateOfBirth: new Date('1990-05-15'),
    placeOfBirth: 'Bengaluru',
    currentAddress: '12 MG Road, Bengaluru',
    permanentAddress: '12 MG Road, Bengaluru',
  },
  {
    name: 'Vikram Singh',
    email: 'vikram@example.com',
    primaryMobile: '9812345678',
    aadhaar: '999888777669',
    pan: 'PQRSX6789K',
    dateOfBirth: new Date('1985-11-02'),
    placeOfBirth: 'Jaipur',
    currentAddress: '44 Civil Lines, Jaipur',
    permanentAddress: '44 Civil Lines, Jaipur',
  },
  {
    name: 'Meera Nair',
    email: 'meera@example.com',
    primaryMobile: '9001234567',
    aadhaar: '123456789012',
    pan: 'LMNOP4321Q',
    dateOfBirth: new Date('1995-03-21'),
    placeOfBirth: 'Kochi',
    currentAddress: '7 Marine Drive, Kochi',
    permanentAddress: '7 Marine Drive, Kochi',
  },
];

async function main() {
  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { ...u, isDeleted: false, deletedAt: null, updatedBy: 'seed' },
      create: { ...u, createdBy: 'seed', updatedBy: 'seed' },
    });
  }
  // eslint-disable-next-line no-console
  console.log(`Seeded ${users.length} users`);
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
