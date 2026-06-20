import { Prisma } from '@prisma/client';
import * as repo from './users.repository';
import type { PublicUser } from './users.repository';
import type { CreateUserInput, UpdateUserInput, ListUsersQuery } from './users.schema';
import { ConflictError, NotFoundError } from '../../types/errors';

export interface PaginatedUsers {
  data: PublicUser[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

// Map a duplicate-key DB error to a 409 naming the conflicting FIELD only
// (never the value, so aadhaar/pan are not leaked).
function conflictFieldFrom(target: unknown): string {
  const raw = Array.isArray(target) ? target.join(',') : String(target ?? '');
  if (raw.includes('email')) return 'email';
  if (raw.includes('aadhaar')) return 'aadhaar';
  if (raw.includes('pan')) return 'pan';
  return 'field';
}

function mapPrismaError(e: unknown): unknown {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
    const field = conflictFieldFrom(e.meta?.target);
    return new ConflictError(`A user with this ${field} already exists`, { field });
  }
  return e;
}

export async function createUser(input: CreateUserInput, actor: string): Promise<PublicUser> {
  try {
    return await repo.create({ ...input, createdBy: actor, updatedBy: actor });
  } catch (e) {
    throw mapPrismaError(e);
  }
}

export async function getUserById(id: string): Promise<PublicUser> {
  const user = await repo.findById(id);
  if (!user) throw new NotFoundError('User not found');
  return user;
}

export async function listUsers(query: ListUsersQuery): Promise<PaginatedUsers> {
  const skip = (query.page - 1) * query.pageSize;
  const { data, total } = await repo.findManyPaginated({
    skip,
    take: query.pageSize,
    sortBy: query.sortBy,
    order: query.order,
  });
  return {
    data,
    page: query.page,
    pageSize: query.pageSize,
    total,
    totalPages: Math.ceil(total / query.pageSize),
  };
}

export async function updateUser(
  id: string,
  input: UpdateUserInput,
  actor: string,
): Promise<PublicUser> {
  // Ensures the user exists and isn't soft-deleted (throws NotFound otherwise).
  await getUserById(id);
  try {
    return await repo.update(id, { ...input, updatedBy: actor });
  } catch (e) {
    throw mapPrismaError(e);
  }
}

export async function softDeleteUser(id: string, actor: string): Promise<void> {
  await getUserById(id);
  await repo.softDelete(id, actor);
}
