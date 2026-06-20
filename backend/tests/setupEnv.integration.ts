// Integration tests run against a REAL Postgres test database.
// We set DATABASE_URL here (before any module import) so it wins over the dev
// .env that dotenv loads later — dotenv never overrides an existing process.env.
// Override with TEST_DATABASE_URL to point at your own instance.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ||
  'postgresql://localhost:5432/requip_users_test?schema=public';
process.env.JWT_SECRET ||= 'test-secret';
process.env.JWT_EXPIRES_IN ||= '1h';
process.env.ADMIN_EMAIL ||= 'admin@example.com';
process.env.ADMIN_PASSWORD ||= 'admin12345';
process.env.CORS_ORIGIN ||= '*';
