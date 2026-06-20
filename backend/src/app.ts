import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error';
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';

// Builds the Express app WITHOUT calling listen(). Keeping app construction
// separate from server startup lets supertest import the app directly,
// and keeps the entrypoint (server.ts) thin.
export function createApp(): Express {
  const app = express();

  // Security headers.
  app.use(helmet());

  // CORS: "*" allows any origin (dev); otherwise a comma-separated allowlist
  // (the Vercel URL in production).
  app.use(
    cors({
      origin:
        env.CORS_ORIGIN === '*'
          ? true
          : env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    }),
  );

  app.use(express.json());

  // Liveness probe (used by Render and for quick smoke tests).
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // API routes.
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', usersRoutes);

  // 404 + centralized error handling go last.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
