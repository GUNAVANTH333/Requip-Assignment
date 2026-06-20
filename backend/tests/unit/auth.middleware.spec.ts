import jwt from 'jsonwebtoken';
import type { Request, Response } from 'express';
import { requireAuth } from '../../src/middleware/auth';
import { UnauthorizedError } from '../../src/types/errors';

const res = {} as Response;

describe('requireAuth middleware', () => {
  it('sets req.user and calls next() with no error for a valid token', () => {
    const token = jwt.sign({ role: 'admin' }, 'test-secret', { subject: 'admin@example.com' });
    const req = { headers: { authorization: `Bearer ${token}` } } as Request;
    const next = jest.fn();

    requireAuth(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({ sub: 'admin@example.com', role: 'admin' });
  });

  it('rejects a missing Authorization header', () => {
    const req = { headers: {} } as Request;
    const next = jest.fn();
    requireAuth(req, res, next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(UnauthorizedError);
  });

  it('rejects a malformed header (no Bearer prefix)', () => {
    const req = { headers: { authorization: 'token123' } } as Request;
    const next = jest.fn();
    requireAuth(req, res, next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(UnauthorizedError);
  });

  it('rejects an invalid/forged token', () => {
    const req = { headers: { authorization: 'Bearer not.a.real.token' } } as Request;
    const next = jest.fn();
    requireAuth(req, res, next);
    expect(next.mock.calls[0][0]).toBeInstanceOf(UnauthorizedError);
  });
});
