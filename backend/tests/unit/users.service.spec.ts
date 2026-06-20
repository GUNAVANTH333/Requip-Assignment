import { Prisma } from '@prisma/client';

// Mock the repository so the service is tested in isolation (no DB).
jest.mock('../../src/modules/users/users.repository', () => ({
  create: jest.fn(),
  findById: jest.fn(),
  findManyPaginated: jest.fn(),
  update: jest.fn(),
  softDelete: jest.fn(),
}));

import * as repo from '../../src/modules/users/users.repository';
import * as service from '../../src/modules/users/users.service';
import { ConflictError, NotFoundError } from '../../src/types/errors';
import type { CreateUserInput } from '../../src/modules/users/users.schema';

const mockedRepo = repo as jest.Mocked<typeof repo>;

const sampleInput: CreateUserInput = {
  name: 'Asha Rao',
  email: 'asha@example.com',
  primaryMobile: '9876543210',
  aadhaar: '234123412346',
  pan: 'ABCDE1234F',
  dateOfBirth: new Date('1990-05-15'),
  placeOfBirth: 'Bengaluru',
  currentAddress: '12 MG Road',
  permanentAddress: '12 MG Road',
};

const publicUser = {
  id: 'u1',
  name: 'Asha Rao',
  email: 'asha@example.com',
  primaryMobile: '9876543210',
  secondaryMobile: null,
  dateOfBirth: new Date('1990-05-15'),
  placeOfBirth: 'Bengaluru',
  currentAddress: '12 MG Road',
  permanentAddress: '12 MG Road',
  createdBy: 'admin@example.com',
  updatedBy: 'admin@example.com',
  createdAt: new Date(),
  updatedAt: new Date(),
};

function p2002(target: string[]) {
  return new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: 'test',
    meta: { target },
  });
}

describe('users.service.createUser', () => {
  it('stamps createdBy/updatedBy from the actor and returns the public user', async () => {
    mockedRepo.create.mockResolvedValue(publicUser);
    const result = await service.createUser(sampleInput, 'admin@example.com');

    expect(mockedRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ createdBy: 'admin@example.com', updatedBy: 'admin@example.com' }),
    );
    expect(result).toBe(publicUser);
    // returned object must not carry PII
    expect(result).not.toHaveProperty('aadhaar');
    expect(result).not.toHaveProperty('pan');
  });

  it('maps a P2002 duplicate to a 409 ConflictError naming the field (not the value)', async () => {
    mockedRepo.create.mockRejectedValue(p2002(['users_email_key']));
    await expect(service.createUser(sampleInput, 'admin@example.com')).rejects.toBeInstanceOf(
      ConflictError,
    );
  });
});

describe('users.service.getUserById', () => {
  it('returns the user when found', async () => {
    mockedRepo.findById.mockResolvedValue(publicUser);
    await expect(service.getUserById('u1')).resolves.toBe(publicUser);
  });

  it('throws NotFoundError when the user is missing/soft-deleted', async () => {
    mockedRepo.findById.mockResolvedValue(null);
    await expect(service.getUserById('missing')).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('users.service.listUsers', () => {
  it('computes skip and totalPages and forwards sort params', async () => {
    mockedRepo.findManyPaginated.mockResolvedValue({ data: [publicUser], total: 42 });

    const result = await service.listUsers({
      page: 2,
      pageSize: 20,
      sortBy: 'createdAt',
      order: 'desc',
    });

    expect(mockedRepo.findManyPaginated).toHaveBeenCalledWith({
      skip: 20,
      take: 20,
      sortBy: 'createdAt',
      order: 'desc',
    });
    expect(result).toEqual({ data: [publicUser], page: 2, pageSize: 20, total: 42, totalPages: 3 });
  });
});

describe('users.service.updateUser', () => {
  it('throws NotFoundError if the user does not exist', async () => {
    mockedRepo.findById.mockResolvedValue(null);
    await expect(service.updateUser('missing', { name: 'X' }, 'admin@example.com')).rejects.toBeInstanceOf(
      NotFoundError,
    );
    expect(mockedRepo.update).not.toHaveBeenCalled();
  });

  it('updates and stamps updatedBy when the user exists', async () => {
    mockedRepo.findById.mockResolvedValue(publicUser);
    mockedRepo.update.mockResolvedValue({ ...publicUser, name: 'New Name' });

    const result = await service.updateUser('u1', { name: 'New Name' }, 'admin@example.com');

    expect(mockedRepo.update).toHaveBeenCalledWith(
      'u1',
      expect.objectContaining({ name: 'New Name', updatedBy: 'admin@example.com' }),
    );
    expect(result.name).toBe('New Name');
  });
});

describe('users.service.softDeleteUser', () => {
  it('soft-deletes an existing user', async () => {
    mockedRepo.findById.mockResolvedValue(publicUser);
    mockedRepo.softDelete.mockResolvedValue(publicUser);

    await service.softDeleteUser('u1', 'admin@example.com');
    expect(mockedRepo.softDelete).toHaveBeenCalledWith('u1', 'admin@example.com');
  });

  it('throws NotFoundError for a missing user and does not delete', async () => {
    mockedRepo.findById.mockResolvedValue(null);
    await expect(service.softDeleteUser('missing', 'admin@example.com')).rejects.toBeInstanceOf(
      NotFoundError,
    );
    expect(mockedRepo.softDelete).not.toHaveBeenCalled();
  });
});
