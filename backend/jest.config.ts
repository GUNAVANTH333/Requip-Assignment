import type { Config } from 'jest';

// Default test run: fast, no database required.
// Unit tests (validators, services with Prisma mocked) and endpoint tests
// (supertest against the app with Prisma mocked) live under tests/unit and tests/endpoint.
// The integration suite (real Postgres) is excluded here and run via jest.integration.config.ts.
const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests/unit', '<rootDir>/tests/endpoint'],
  testMatch: ['**/*.spec.ts'],
  clearMocks: true,
  collectCoverageFrom: ['src/**/*.ts', '!src/server.ts'],
};

export default config;
