import { z } from 'zod';

// All request validation lives in Zod. These schemas are the single source of
// truth for shape + rules and are unit-testable directly via .safeParse().

// Indian mobile: accept common input variants (+91 / 91 / leading 0, spaces,
// dashes, parens), normalize to the bare 10-digit form, then require 6–9 start.
const indianMobile = z
  .string()
  .transform((v) => {
    let s = v.replace(/[\s\-()]/g, '');
    if (s.startsWith('+91')) s = s.slice(3);
    else if (s.startsWith('91') && s.length === 12) s = s.slice(2);
    if (s.startsWith('0') && s.length === 11) s = s.slice(1);
    return s;
  })
  .refine((v) => /^[6-9]\d{9}$/.test(v), {
    message: 'Must be a valid 10-digit Indian mobile number starting 6-9',
  });

const aadhaar = z
  .string()
  .regex(/^\d{12}$/, { message: 'Aadhaar must be exactly 12 digits' });

const pan = z
  .string()
  .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, { message: 'PAN must match format ABCDE1234F' });

const dateOfBirth = z.coerce
  .date({ errorMap: () => ({ message: 'Date of birth must be a valid date' }) })
  .refine((d) => d.getTime() < Date.now(), {
    message: 'Date of birth must be in the past',
  });

export const createUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  email: z.string().email('Must be a valid email address').max(255),
  primaryMobile: indianMobile,
  secondaryMobile: indianMobile.optional(),
  aadhaar,
  pan,
  dateOfBirth,
  placeOfBirth: z.string().min(1, 'Place of birth is required'),
  currentAddress: z.string().min(1, 'Current address is required'),
  permanentAddress: z.string().min(1, 'Permanent address is required'),
});

// Partial update — every field optional, but any provided field is re-validated.
export const updateUserSchema = createUserSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

// Pagination/sort query. sortBy is an enum allowlist (no arbitrary column names).
export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(['createdAt', 'updatedAt', 'name', 'email']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export const idParamSchema = z.object({
  id: z.string().uuid('Invalid user id'),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
