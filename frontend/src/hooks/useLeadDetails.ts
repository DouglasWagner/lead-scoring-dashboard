import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { Lead } from '../types';

export function useLeadDetails(tenantId: string | null, leadId?: string) {
  return useQuery({
    queryKey: ['lead', tenantId, leadId],
    queryFn: async () =>
      (await api.get<Lead>(`/leads/${leadId}`, { params: { tenantId } })).data,
    enabled: Boolean(tenantId && leadId),
    refetchInterval: tenantId && leadId ? 3_000 : false,
  });
}
