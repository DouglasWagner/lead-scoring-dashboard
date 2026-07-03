import { Queue } from 'bullmq';
import { env } from '../../config/env';

export const LEAD_EVENTS_QUEUE = 'lead-events';

export interface LeadEventJobData {
  eventId: string;
  tenantId: string;
  leadId: string;
}

export const redisConnection = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  maxRetriesPerRequest: null,
};

export const leadEventsQueue = new Queue<LeadEventJobData>(LEAD_EVENTS_QUEUE, {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1_000 },
    removeOnComplete: 1_000,
    removeOnFail: 5_000,
  },
});
