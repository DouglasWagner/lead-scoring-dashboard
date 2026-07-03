import { Request, Response } from 'express';
import { createEventSchema, listEventsQuerySchema } from './event.schema';
import { eventService } from './event.service';

export async function createEvent(req: Request, res: Response): Promise<void> {
  const input = createEventSchema.parse(req.body);
  const event = await eventService.create(input);
  res.status(202).json(event);
}

export async function listEvents(req: Request, res: Response): Promise<void> {
  const { tenantId, leadId } = listEventsQuerySchema.parse(req.query);
  res.json(await eventService.list(tenantId, leadId));
}
