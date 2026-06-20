import request from 'supertest';
import { createApp } from '../../src/app';

const app = createApp();

describe('POST /api/v1/auth/login', () => {
  it('returns a token for valid admin credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@example.com', password: 'admin12345' })
      .expect(200);
    expect(typeof res.body.token).toBe('string');
  });

  it('returns 401 for invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@example.com', password: 'wrong' })
      .expect(401);
    expect(res.body.error).toBe('Unauthorized');
  });

  it('returns 400 for a malformed body', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'not-an-email' })
      .expect(400);
    expect(res.body.error).toBe('ValidationError');
    expect(Array.isArray(res.body.details)).toBe(true);
  });
});
