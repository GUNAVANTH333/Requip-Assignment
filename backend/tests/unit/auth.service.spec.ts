import jwt from 'jsonwebtoken';
import { login } from '../../src/modules/auth/auth.service';
import { UnauthorizedError } from '../../src/types/errors';

// Credentials/secret come from tests/setupEnv.ts.
describe('auth.service.login', () => {
  it('issues a JWT with the admin subject + role for valid credentials', () => {
    const { token } = login('admin@example.com', 'admin12345');
    const decoded = jwt.verify(token, 'test-secret') as jwt.JwtPayload;
    expect(decoded.sub).toBe('admin@example.com');
    expect(decoded.role).toBe('admin');
  });

  it('throws UnauthorizedError for a wrong password', () => {
    expect(() => login('admin@example.com', 'wrong')).toThrow(UnauthorizedError);
  });

  it('throws UnauthorizedError for an unknown email', () => {
    expect(() => login('someone@example.com', 'admin12345')).toThrow(UnauthorizedError);
  });
});
