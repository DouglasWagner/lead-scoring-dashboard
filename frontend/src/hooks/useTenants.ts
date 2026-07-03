import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { Tenant } from '../types';

export function useTenants() {
  return useQuery({
    queryKey: ['tenants'],
    queryFn: async () => (await api.get<Tenant[]>('/tenants')).data,
  });
}

export function useCreateTenant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => (await api.post<Tenant>('/tenants', { name })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tenants'] }),
  });
}
