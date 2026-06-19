import {
  createUserSchema,
  updateUserSchema,
  listUsersQuerySchema,
  idParamSchema,
} from '../../src/modules/users/users.schema';

const validUser = {
  name: 'Asha Rao',
  email: 'asha@example.com',
  primaryMobile: '9876543210',
  aadhaar: '234123412346',
  pan: 'ABCDE1234F',
  dateOfBirth: '1990-05-15',
  placeOfBirth: 'Bengaluru',
  currentAddress: '12 MG Road',
  permanentAddress: '12 MG Road',
};

describe('createUserSchema', () => {
  it('accepts a valid payload', () => {
    expect(createUserSchema.safeParse(validUser).success).toBe(true);
  });

  it('normalizes mobile (+91 / 0 / separators) to 10 digits', () => {
    const parsed = createUserSchema.parse({ ...validUser, primaryMobile: '+91 98765-43210' });
    expect(parsed.primaryMobile).toBe('9876543210');
  });

  it('coerces dateOfBirth to a Date', () => {
    const parsed = createUserSchema.parse(validUser);
    expect(parsed.dateOfBirth).toBeInstanceOf(Date);
  });

  it.each([
    ['email', { email: 'not-an-email' }],
    ['primaryMobile', { primaryMobile: '5876543210' }], // starts with 5
    ['primaryMobile', { primaryMobile: '12345' }],
    ['aadhaar', { aadhaar: '12345' }],
    ['aadhaar', { aadhaar: 'abcd12341234' }],
    ['pan', { pan: 'abcde1234f' }], // lowercase
    ['pan', { pan: 'ABCD1234F' }],
    ['name', { name: '' }],
  ])('rejects invalid %s', (_field, override) => {
    expect(createUserSchema.safeParse({ ...validUser, ...override }).success).toBe(false);
  });

  it('rejects a future dateOfBirth', () => {
    const future = new Date(Date.now() + 86_400_000).toISOString();
    expect(createUserSchema.safeParse({ ...validUser, dateOfBirth: future }).success).toBe(false);
  });

  it('does NOT echo the raw value in error issues (no PII leak)', () => {
    const result = createUserSchema.safeParse({ ...validUser, aadhaar: '999' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const serialized = JSON.stringify(result.error.issues);
      expect(serialized).not.toContain('999');
    }
  });

  it('accepts an optional valid secondaryMobile and rejects an invalid one', () => {
    expect(createUserSchema.safeParse({ ...validUser, secondaryMobile: '9123456780' }).success).toBe(true);
    expect(createUserSchema.safeParse({ ...validUser, secondaryMobile: '12' }).success).toBe(false);
  });
});

describe('updateUserSchema', () => {
  it('accepts a partial payload', () => {
    expect(updateUserSchema.safeParse({ name: 'New Name' }).success).toBe(true);
  });

  it('re-validates provided fields', () => {
    expect(updateUserSchema.safeParse({ pan: 'bad' }).success).toBe(false);
  });

  it('rejects an empty object', () => {
    expect(updateUserSchema.safeParse({}).success).toBe(false);
  });
});

describe('listUsersQuerySchema', () => {
  it('applies defaults when empty', () => {
    const parsed = listUsersQuerySchema.parse({});
    expect(parsed).toEqual({ page: 1, pageSize: 20, sortBy: 'createdAt', order: 'desc' });
  });

  it('coerces numeric strings', () => {
    const parsed = listUsersQuerySchema.parse({ page: '2', pageSize: '5' });
    expect(parsed.page).toBe(2);
    expect(parsed.pageSize).toBe(5);
  });

  it('rejects a non-allowlisted sortBy', () => {
    expect(listUsersQuerySchema.safeParse({ sortBy: 'aadhaar' }).success).toBe(false);
  });

  it('rejects pageSize over the max', () => {
    expect(listUsersQuerySchema.safeParse({ pageSize: '1000' }).success).toBe(false);
  });
});

describe('idParamSchema', () => {
  it('accepts a uuid', () => {
    expect(idParamSchema.safeParse({ id: '3f1e7c2a-6b1d-4c9e-9b2a-1f0c2d3e4f5a' }).success).toBe(true);
  });
  it('rejects a non-uuid', () => {
    expect(idParamSchema.safeParse({ id: '123' }).success).toBe(false);
  });
});
