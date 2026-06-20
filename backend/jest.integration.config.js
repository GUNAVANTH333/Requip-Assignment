// Opt-in integration suite — requires a live Postgres test database (DATABASE_URL).
// Run with: npm run test:integration
/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/tests/setupEnv.integration.ts'],
  testMatch: ['<rootDir>/tests/integration/**/*.spec.ts'],
  clearMocks: true,
};
