import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

// End-to-end against a real Postgres test DB: exercises real unique constraints
// and soft-delete filtering that the mocked endpoint tests can't.
const app = createApp();
const authHeader = `Bearer ${jwt.sign({ role: 'admin' }, process.env.JWT_SECRET as string, {
  subject: process.env.ADMIN_EMAIL,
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

async function truncate() {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "users" RESTART IDENTITY CASCADE');
}

beforeAll(truncate);
afterAll(async () => {
  await truncate();
  await prisma.$disconnect();
});

describe('Users API (integration)', () => {
  it('creates, lists, enforces uniqueness, and soft-deletes', async () => {
    const created = await request(app)
      .post('/api/v1/users')
      .set('Authorization', authHeader)
      .send(validBody)
      .expect(201);

    const id = created.body.id;
    expect(created.body).not.toHaveProperty('aadhaar');
    expect(created.body.primaryMobile).toBe('9876543210');

    // Real unique constraint on email/aadhaar/pan -> 409
    await request(app)
      .post('/api/v1/users')
      .set('Authorization', authHeader)
      .send(validBody)
      .expect(409);

    const list = await request(app)
      .get('/api/v1/users?page=1&pageSize=20')
      .set('Authorization', authHeader)
      .expect(200);
    expect(list.body.total).toBe(1);

    await request(app)
      .delete(`/api/v1/users/${id}`)
      .set('Authorization', authHeader)
      .expect(204);

    // Soft-deleted users are excluded from reads.
    await request(app).get(`/api/v1/users/${id}`).set('Authorization', authHeader).expect(404);
    const after = await request(app)
      .get('/api/v1/users')
      .set('Authorization', authHeader)
      .expect(200);
    expect(after.body.total).toBe(0);
  });
});
