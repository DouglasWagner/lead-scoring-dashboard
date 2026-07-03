import { Prisma } from '@prisma/client';
import { prisma } from '../../db/prisma';
import { AppError } from '../../shared/AppError';
import { logger } from '../../shared/logger';
import { CreateLeadInput } from './lead.schema';

export class LeadService {
  async create(input: CreateLeadInput) {
    const tenant = await prisma.tenant.findUnique({ where: { id: input.tenantId } });
    if (!tenant) throw new AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');

    try {
      const lead = await prisma.lead.create({ data: input });
      logger.info({ tenantId: input.tenantId, leadId: lead.id }, 'lead created');
      return lead;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new AppError(
          'A lead with this email already exists in this tenant',
          409,
          'LEAD_EMAIL_EXISTS',
        );
      }
      throw error;
    }
  }

  async list(tenantId: string) {
    // tenantId belongs in every tenant-owned query; omitting it can leak SaaS customer data.
    return prisma.lead.findMany({
      where: { tenantId },
      orderBy: [{ score: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async getById(tenantId: string, leadId: string) {
    const lead = await prisma.lead.findUnique({
      where: { id_tenantId: { id: leadId, tenantId } },
      include: { events: { orderBy: { createdAt: 'desc' } } },
    });

    if (!lead) throw new AppError('Lead not found', 404, 'LEAD_NOT_FOUND');
    return lead;
  }
}

export const leadService = new LeadService();
