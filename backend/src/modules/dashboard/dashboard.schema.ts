import { z } from 'zod';

export const dashboardQuerySchema = z.object({
  tenantId: z.string().uuid(),
});
