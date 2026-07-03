import { prisma } from '../../db/prisma';
import { leadEventsQueue } from '../queues/lead-events.queue';
import { SCORING_RULES } from '../scoring/scoring.rules';
import { AppError } from '../../shared/AppError';
import { logger } from '../../shared/logger';
import { CreateEventInput } from './event.schema';

export class EventService {
  async create(input: CreateEventInput) {
    logger.info(
      { tenantId: input.tenantId, leadId: input.leadId, eventType: input.eventType },
      'event received',
    );

    const tenant = await prisma.tenant.findUnique({ where: { id: input.tenantId } });
    if (!tenant) throw new AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');

    const lead = await prisma.lead.findUnique({
      where: { id_tenantId: { id: input.leadId, tenantId: input.tenantId } },
    });
    if (!lead) {
      throw new AppError('Lead not found in this tenant', 404, 'LEAD_NOT_FOUND');
    }

    const event = await prisma.leadEvent.create({
      data: { ...input, scoreDelta: SCORING_RULES[input.eventType] },
    });

    await leadEventsQueue.add(
      'process-lead-event',
      { eventId: event.id, tenantId: input.tenantId, leadId: input.leadId },
      { jobId: event.id },
    );
    logger.info(
      { eventId: event.id, tenantId: input.tenantId, leadId: input.leadId },
      'event enqueued',
    );

    return event;
  }

  async list(tenantId: string, leadId?: string) {
    return prisma.leadEvent.findMany({
      where: { tenantId, ...(leadId ? { leadId } : {}) },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const eventService = new EventService();
