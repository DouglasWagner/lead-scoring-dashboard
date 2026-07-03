import { z } from 'zod';

export const tenantQuerySchema = z.object({
  tenantId: z.string().uuid(),
});

export const leadParamsSchema = z.object({
  leadId: z.string().uuid(),
});

export const createLeadSchema = z.object({
  tenantId: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(254),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
