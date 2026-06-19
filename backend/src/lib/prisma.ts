import { PrismaClient } from '@prisma/client';

// Single shared PrismaClient for the whole process. Creating multiple clients
// opens redundant connection pools and can exhaust Postgres connections, so we
// export one instance and import it wherever DB access is needed.
export const prisma = new PrismaClient();
