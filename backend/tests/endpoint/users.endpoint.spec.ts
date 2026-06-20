import { Prisma } from '@prisma/client';

// Mock the DB boundary only — routes, middleware, controllers and services all
// run for real. This makes the endpoint tests fast and DB-free.
jest.mock('../../src/lib/prisma', () => ({
  prisma: {
    user: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

const app = createApp();

// Typed handle to the mocked client.
const db = prisma as unknown as {
  user: Record<'create' | 'findFirst' | 'findMany' | 'count' | 'update', jest.Mock>;
  $transaction: jest.Mock;
};

const authHeader = `Bearer ${jwt.sign({ role: 'admin' }, 'test-secret', {
  subject: 'admin@example.com',
})}`;

const validBody = {
  name: 'Asha Rao',
  email: 'asha@example.com',
  primaryMobile: '+91 98765-43210',
  aadhaar: '234123412346',
  pan: 'ABCDE1234F',
  dateOfBirth: '1990-05-15',
  placeOfBirth: 'Bengaluru',
  currentAddress: '12 MG Road',
  permanentAddress: '12 MG Road',
};

// What the repository's publicUserSelect would return (no aadhaar/pan).
const publicUser = {
  id: '3f1e7c2a-6b1d-4c9e-9b2a-1f0c2d3e4f5a',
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

describe('Users endpoints — auth', () => {
  it('rejects unauthenticated requests with 401', async () => {
    await request(app).get('/api/v1/users').expect(401);
  });
});

describe('POST /api/v1/users', () => {
  it('creates a user (201) and never returns aadhaar/pan', async () => {
    db.user.create.mockResolvedValue(publicUser);
    const res = await request(app)
      .post('/api/v1/users')
      .set('Authorization', authHeader)
      .send(validBody)
      .expect(201);

    expect(res.body.id).toBe(publicUser.id);
    expect(res.body.primaryMobile).toBe('9876543210'); // normalized
    expect(res.body).not.toHaveProperty('aadhaar');
    expect(res.body).not.toHaveProperty('pan');
  });

  it('returns 400 on validation failure without echoing the raw value', async () => {
    const res = await request(app)
      .post('/api/v1/users')
      .set('Authorization', authHeader)
      .send({ ...validBody, aadhaar: '99' })
      .expect(400);

    expect(res.body.error).toBe('ValidationError');
    expect(JSON.stringify(res.body)).not.toContain('99');
    expect(db.user.create).not.toHaveBeenCalled();
  });

  it('maps a duplicate key to 409', async () => {
    db.user.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', {
        code: 'P2002',
        clientVersion: 'test',
        meta: { target: ['users_email_key'] },
      }),
    );
    const res = await request(app)
      .post('/api/v1/users')
      .set('Authorization', authHeader)
      .send(validBody)
      .expect(409);
    expect(res.body.error).toBe('Conflict');
  });
});

describe('GET /api/v1/users', () => {
  it('returns the paginated shape', async () => {
    db.$transaction.mockResolvedValue([[publicUser], 1]);
    const res = await request(app)
      .get('/api/v1/users?page=1&pageSize=20')
      .set('Authorization', authHeader)
      .expect(200);

    expect(res.body).toMatchObject({ page: 1, pageSize: 20, total: 1, totalPages: 1 });
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0]).not.toHaveProperty('aadhaar');
  });

  it('rejects a non-allowlisted sortBy with 400', async () => {
    await request(app)
      .get('/api/v1/users?sortBy=aadhaar')
      .set('Authorization', authHeader)
      .expect(400);
  });
});

describe('GET /api/v1/users/:id', () => {
  it('returns 404 for a missing/soft-deleted user', async () => {
    db.user.findFirst.mockResolvedValue(null);
    await request(app)
      .get(`/api/v1/users/${publicUser.id}`)
      .set('Authorization', authHeader)
      .expect(404);
  });
});

describe('DELETE /api/v1/users/:id', () => {
  it('soft-deletes an existing user (204)', async () => {
    db.user.findFirst.mockResolvedValue(publicUser);
    db.user.update.mockResolvedValue(publicUser);
    await request(app)
      .delete(`/api/v1/users/${publicUser.id}`)
      .set('Authorization', authHeader)
      .expect(204);
    expect(db.user.update).toHaveBeenCalled();
  });

  it('returns 404 when deleting a missing user', async () => {
    db.user.findFirst.mockResolvedValue(null);
    await request(app)
      .delete(`/api/v1/users/${publicUser.id}`)
      .set('Authorization', authHeader)
      .expect(404);
  });
});
