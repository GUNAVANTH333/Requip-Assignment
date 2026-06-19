import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError } from '../types/errors';

// 404 for unmatched routes — runs after all real routes.
export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'NotFound', message: 'Route not found' });
};

// Centralized error handler. Express identifies it by its 4-arg signature,
// so `next` must stay in the signature even though it is unused.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  // Unknown/unexpected error — never leak internal details (stack, query, PII).
  res.status(500).json({ error: 'InternalServerError', message: 'Something went wrong' });
};
