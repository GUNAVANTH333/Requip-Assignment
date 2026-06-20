import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';

// The ONLY shape returned to callers. Crucially omits aadhaar + pan so those
// values can never reach an API response. Also omits internal soft-delete flags.
export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  primaryMobile: true,
  secondaryMobile: true,
  dateOfBirth: true,
  placeOfBirth: true,
  currentAddress: true,
  permanentAddress: true,
  createdBy: true,
  updatedBy: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{ select: typeof publicUserSelect }>;

export function create(data: Prisma.UserCreateInput): Promise<PublicUser> {
  return prisma.user.create({ data, select: publicUserSelect });
}

// Reads always exclude soft-deleted rows.
export function findById(id: string): Promise<PublicUser | null> {
  return prisma.user.findFirst({ where: { id, isDeleted: false }, select: publicUserSelect });
}

export async function findManyPaginated(params: {
  skip: number;
  take: number;
  sortBy: string;
  order: 'asc' | 'desc';
}): Promise<{ data: PublicUser[]; total: number }> {
  const where: Prisma.UserWhereInput = { isDeleted: false };
  // sortBy is constrained to an allowlist by the Zod query schema, so this
  // dynamic key is safe.
  const orderBy = { [params.sortBy]: params.order } as Prisma.UserOrderByWithRelationInput;

  const [data, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      skip: params.skip,
      take: params.take,
      orderBy,
      select: publicUserSelect,
    }),
    prisma.user.count({ where }),
  ]);

  return { data, total };
}

export function update(id: string, data: Prisma.UserUpdateInput): Promise<PublicUser> {
  return prisma.user.update({ where: { id }, data, select: publicUserSelect });
}

export function softDelete(id: string, actor: string): Promise<PublicUser> {
  return prisma.user.update({
    where: { id },
    data: { isDeleted: true, deletedAt: new Date(), updatedBy: actor },
    select: publicUserSelect,
  });
}
