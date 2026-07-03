import { Request, Response } from 'express';
import { dashboardQuerySchema } from './dashboard.schema';
import { dashboardService } from './dashboard.service';

export async function getDashboardStats(req: Request, res: Response): Promise<void> {
  const { tenantId } = dashboardQuerySchema.parse(req.query);
  res.json(await dashboardService.stats(tenantId));
}
