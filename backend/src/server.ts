import { app } from './app';
import { env } from './config/env';
import { prisma } from './db/prisma';
import { healthRedis } from './modules/health/health.controller';
import { leadEventsQueue } from './modules/queues/lead-events.queue';
import { logger } from './shared/logger';

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, 'API listening');
});

async function shutdown(signal: string): Promise<void> {
  logger.info({ signal }, 'shutting down API');
  server.close(async () => {
    healthRedis.disconnect();
    await Promise.all([prisma.$disconnect(), leadEventsQueue.close()]);
    process.exit(0);
  });
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
