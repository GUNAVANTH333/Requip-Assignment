import rateLimit from 'express-rate-limit';

// Throttle login attempts to slow brute-force guessing of the admin credential.
// 10 attempts per IP per 15 minutes.
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'TooManyRequests',
    message: 'Too many login attempts, please try again later',
  },
});
