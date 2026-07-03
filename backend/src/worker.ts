import { prisma } from './db/prisma';
import { createLeadEventsWorker } from './modules/queues/lead-events.processor';
import { logger } from './shared/logger';

const worker = createLeadEventsWorker();
logger.info('lead-events worker started');

async function shutdown(signal: string): Promise<void> {
  logger.info({ signal }, 'shutting down worker');
  await worker.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
