import { Request, Response } from 'express';
import { createLeadSchema, leadParamsSchema, tenantQuerySchema } from './lead.schema';
import { leadService } from './lead.service';

export async function createLead(req: Request, res: Response): Promise<void> {
  const input = createLeadSchema.parse(req.body);
  res.status(201).json(await leadService.create(input));
}

export async function listLeads(req: Request, res: Response): Promise<void> {
  const { tenantId } = tenantQuerySchema.parse(req.query);
  res.json(await leadService.list(tenantId));
}

export async function getLead(req: Request, res: Response): Promise<void> {
  const { tenantId } = tenantQuerySchema.parse(req.query);
  const { leadId } = leadParamsSchema.parse(req.params);
  res.json(await leadService.getById(tenantId, leadId));
}
