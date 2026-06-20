import { Router } from 'express';
import { authRateLimiter } from '../../middleware/rateLimit';
import { validate } from '../../middleware/validate';
import { loginSchema } from './auth.schema';
import { login } from './auth.controller';

const router = Router();

// POST /api/v1/auth/login — rate-limited, validated, then handled.
router.post('/login', authRateLimiter, validate(loginSchema), login);

export default router;
