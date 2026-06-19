import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './lib/prisma';

const app = createApp();

const server = app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on port ${env.PORT}`);
});

// Graceful shutdown: stop accepting new connections, let in-flight requests
// finish, disconnect Prisma, then exit.
function shutdown(signal: string): void {
  // eslint-disable-next-line no-console
  console.log(`${signal} received — shutting down gracefully`);
  server.close(() => {
    void prisma.$disconnect().finally(() => {
      // eslint-disable-next-line no-console
      console.log('HTTP server closed');
      process.exit(0);
    });
  });
  // Failsafe: force-exit if connections don't drain in time.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
