import { Job, Worker } from 'bullmq';
import { prisma } from '../../db/prisma';
import { logger } from '../../shared/logger';
import { statusForScore } from '../scoring/scoring.service';
import {
  LEAD_EVENTS_QUEUE,
  LeadEventJobData,
  redisConnection,
} from './lead-events.queue';

export async function processLeadEvent(job: Job<LeadEventJobData>): Promise<void> {
  const { eventId, tenantId, leadId } = job.data;
  logger.info({ jobId: job.id, eventId, tenantId, leadId }, 'event processing started');

  const result = await prisma.$transaction(async (tx) => {
    const event = await tx.leadEvent.findUnique({
      where: { id_tenantId: { id: eventId, tenantId } },
    });

    if (!event || event.leadId !== leadId) {
      throw new Error(`Event ${eventId} was not found in the supplied tenant and lead scope`);
    }

    // The conditional update is the idempotency claim. BullMQ retries cannot score twice.
    const claim = await tx.leadEvent.updateMany({
      where: { id: eventId, tenantId, leadId, processedAt: null },
      data: { processedAt: new Date() },
    });
    if (claim.count === 0) return null;

    const lead = await tx.lead.update({
      where: { id_tenantId: { id: leadId, tenantId } },
      data: { score: { increment: event.scoreDelta } },
    });
    const status = statusForScore(lead.score);

    if (lead.status !== status) {
      await tx.lead.update({
        where: { id_tenantId: { id: leadId, tenantId } },
        data: { status },
      });
    }

    return { score: lead.score, status };
  });

  logger.info(
    { jobId: job.id, eventId, tenantId, leadId, ...result, alreadyProcessed: result === null },
    'event processed successfully',
  );
}

export function createLeadEventsWorker(): Worker<LeadEventJobData> {
  const worker = new Worker<LeadEventJobData>(LEAD_EVENTS_QUEUE, processLeadEvent, {
    connection: redisConnection,
    concurrency: 10,
  });

  worker.on('failed', (job, error) => {
    logger.error(
      { err: error, jobId: job?.id, eventId: job?.data.eventId, attemptsMade: job?.attemptsMade },
      'event processing failed',
    );
  });

  return worker;
}
