import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { DashboardStats } from '../types';

export function useDashboardStats(tenantId: string | null) {
  return useQuery({
    queryKey: ['dashboard-stats', tenantId],
    queryFn: async () =>
      (await api.get<DashboardStats>('/dashboard/stats', { params: { tenantId } })).data,
    enabled: Boolean(tenantId),
    refetchInterval: tenantId ? 3_000 : false,
  });
}
