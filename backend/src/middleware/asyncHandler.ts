import type { RequestHandler } from 'express';

// Wraps an async route handler so any rejected promise is forwarded to the
// centralized error middleware (Express 4 only auto-catches synchronous throws).
export const asyncHandler =
  (fn: RequestHandler): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
