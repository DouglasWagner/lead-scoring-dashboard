import { LeadStatus } from '@prisma/client';
import { prisma } from '../../db/prisma';

export class DashboardService {
  async stats(tenantId: string) {
    const [totalLeads, hotLeads, warmLeads, coldLeads, scores, eventsProcessed] =
      await Promise.all([
        prisma.lead.count({ where: { tenantId } }),
        prisma.lead.count({ where: { tenantId, status: LeadStatus.HOT } }),
        prisma.lead.count({ where: { tenantId, status: LeadStatus.WARM } }),
        prisma.lead.count({ where: { tenantId, status: LeadStatus.COLD } }),
        prisma.lead.aggregate({ where: { tenantId }, _avg: { score: true } }),
        prisma.leadEvent.count({ where: { tenantId, processedAt: { not: null } } }),
      ]);

    return {
      totalLeads,
      hotLeads,
      warmLeads,
      coldLeads,
      averageScore: Math.round(scores._avg.score ?? 0),
      eventsProcessed,
    };
  }
}

export const dashboardService = new DashboardService();
