import type { Config } from 'jest';

// Opt-in integration suite — requires a live Postgres test database (DATABASE_URL).
// Run with: npm run test:integration
const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests/integration'],
  testMatch: ['**/*.spec.ts'],
  clearMocks: true,
};

export default config;
