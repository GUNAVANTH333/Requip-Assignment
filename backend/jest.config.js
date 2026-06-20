// Default test run: fast, no database required.
// Unit tests (validators, services with Prisma mocked) and endpoint tests
// (supertest against the app with Prisma mocked) live under tests/unit and tests/endpoint.
// The integration suite (real Postgres) is excluded here and run via jest.integration.config.js.
/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/tests/setupEnv.ts'],
  // Default run = unit + endpoint suites (no DB). Globs (not roots) so a missing
  // directory simply matches nothing instead of erroring. Integration is separate.
  testMatch: [
    '<rootDir>/tests/unit/**/*.spec.ts',
    '<rootDir>/tests/endpoint/**/*.spec.ts',
  ],
  clearMocks: true,
  collectCoverageFrom: ['src/**/*.ts', '!src/server.ts'],
};
