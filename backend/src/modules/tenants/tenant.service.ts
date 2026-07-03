import { prisma } from '../../db/prisma';
import { logger } from '../../shared/logger';
import { CreateTenantInput } from './tenant.schema';

export class TenantService {
  async create(input: CreateTenantInput) {
    const tenant = await prisma.tenant.create({ data: input });
    logger.info({ tenantId: tenant.id }, 'tenant created');
    return tenant;
  }

  async list() {
    return prisma.tenant.findMany({ orderBy: { createdAt: 'desc' } });
  }
}

export const tenantService = new TenantService();
