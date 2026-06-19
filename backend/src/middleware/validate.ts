import type { RequestHandler } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError } from '../types/errors';

type RequestPart = 'body' | 'query' | 'params';

// Validates a request part against a Zod schema BEFORE the controller runs.
// The parsed/normalized result is stored on res.locals[part] — we don't reassign
// req.query/req.params because Express defines those as getter-only properties.
// On failure we throw a ValidationError carrying field-level messages ONLY; raw
// input values (e.g. aadhaar/pan) are never echoed back.
export function validate(schema: ZodSchema, part: RequestPart = 'body'): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || part,
        message: issue.message,
      }));
      next(new ValidationError(details));
      return;
    }
    res.locals[part] = result.data;
    next();
  };
}
