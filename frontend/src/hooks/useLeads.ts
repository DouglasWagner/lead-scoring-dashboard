import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { Lead } from '../types';

export function useLeads(tenantId: string | null) {
  return useQuery({
    queryKey: ['leads', tenantId],
    queryFn: async () => (await api.get<Lead[]>('/leads', { params: { tenantId } })).data,
    enabled: Boolean(tenantId),
    refetchInterval: tenantId ? 3_000 : false,
  });
}
