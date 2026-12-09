import { env, validateProductionEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { logger } from './config/logger.js';
import { createApp } from './app.js';
import { seedCoreData } from './seeds/seedData.js';
import { CodingQuestion } from './models/CodingQuestion.js';
import { User } from './models/User.js';

async function startServer() {
  validateProductionEnv(logger);
  await connectDatabase();

  if (env.nodeEnv !== 'production') {
    await seedCoreData({ quiet: true });
  } else {
    const [codingCount, adminCount] = await Promise.all([
      CodingQuestion.estimatedDocumentCount(),
      User.countDocuments({ role: 'admin' })
    ]);
    if (codingCount === 0 || adminCount === 0) {
      logger.info('Empty production database detected; running idempotent initial seed...');
      await seedCoreData({ quiet: true });
    }
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    logger.info(`CareerPilot AI API listening on port ${env.port}`, {
      env: env.nodeEnv,
      origins: env.clientOrigins
    });
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(`Port ${env.port} is already in use by another running process. Stop the existing backend process before restarting.`);
    } else {
      logger.error('HTTP server error', { error: err.message });
    }
    process.exit(1);
  });

  const shutdown = async (signal) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  logger.error('Failed to start server', { error: err.message });
  process.exit(1);
});
