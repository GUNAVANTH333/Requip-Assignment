// Runs before any module is imported in a test file (jest `setupFiles`).
// Provides the env vars that src/config/env.ts validates at import time, so unit
// and endpoint tests don't need a real .env. Uses ||= so a real env still wins.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL ||= 'postgresql://localhost:5432/requip_users_test?schema=public';
process.env.JWT_SECRET ||= 'test-secret';
process.env.JWT_EXPIRES_IN ||= '1h';
process.env.ADMIN_EMAIL ||= 'admin@example.com';
process.env.ADMIN_PASSWORD ||= 'admin12345';
process.env.CORS_ORIGIN ||= '*';
