import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UnauthorizedError } from '../types/errors';

export interface AuthUser {
  sub: string; // JWT subject — the admin email; used for createdBy/updatedBy
  role: string;
}

// Augment Express's Request so controllers can read req.user in a typed way.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

// Verifies the Bearer JWT and attaches the decoded user to req.
export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    next(new UnauthorizedError('Missing or malformed Authorization header'));
    return;
  }

  const token = header.slice('Bearer '.length);
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
    req.user = { sub: String(decoded.sub), role: String(decoded.role ?? 'admin') };
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired token'));
  }
};
