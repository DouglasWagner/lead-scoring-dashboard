import { EventType } from '@prisma/client';
import { z } from 'zod';

export const createEventSchema = z.object({
  tenantId: z.string().uuid(),
  leadId: z.string().uuid(),
  eventType: z.nativeEnum(EventType),
});

export const listEventsQuerySchema = z.object({
  tenantId: z.string().uuid(),
  leadId: z.string().uuid().optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
