import { Request, Response } from 'express';
import { createTenantSchema } from './tenant.schema';
import { tenantService } from './tenant.service';

export async function createTenant(req: Request, res: Response): Promise<void> {
  const input = createTenantSchema.parse(req.body);
  const tenant = await tenantService.create(input);
  res.status(201).json(tenant);
}

export async function listTenants(_req: Request, res: Response): Promise<void> {
  res.json(await tenantService.list());
}
