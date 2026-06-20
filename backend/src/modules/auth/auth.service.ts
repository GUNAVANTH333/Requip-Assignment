import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { UnauthorizedError } from '../../types/errors';

// Minimal auth: a single admin credential seeded from env. This is intentionally
// not a full user/role system — its only job is to gate the User APIs.
export function login(email: string, password: string): { token: string } {
  if (email !== env.ADMIN_EMAIL || password !== env.ADMIN_PASSWORD) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // `subject` becomes the JWT `sub`, later used to populate createdBy/updatedBy.
  // Cast works around a known @types/jsonwebtoken typing of expiresIn.
  const options = {
    subject: env.ADMIN_EMAIL,
    expiresIn: env.JWT_EXPIRES_IN,
  } as unknown as jwt.SignOptions;

  const token = jwt.sign({ role: 'admin' }, env.JWT_SECRET, options);
  return { token };
}
