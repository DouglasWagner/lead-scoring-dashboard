import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { useTenants } from '../hooks/useTenants';

interface TenantContextValue {
  tenantId: string | null;
  setTenantId: (tenantId: string) => void;
  hasTenants: boolean;
  isLoading: boolean;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const { data: tenants = [], isLoading } = useTenants();
  const [tenantId, setTenantIdState] = useState<string | null>(
    () => localStorage.getItem('lead-scoring-tenant'),
  );

  useEffect(() => {
    if (!tenants.length) return;
    if (!tenantId || !tenants.some((tenant) => tenant.id === tenantId)) {
      setTenantIdState(tenants[0].id);
      localStorage.setItem('lead-scoring-tenant', tenants[0].id);
    }
  }, [tenantId, tenants]);

  const value = useMemo(
    () => ({
      tenantId,
      setTenantId: (id: string) => {
        setTenantIdState(id);
        localStorage.setItem('lead-scoring-tenant', id);
      },
      hasTenants: tenants.length > 0,
      isLoading,
    }),
    [isLoading, tenantId, tenants.length],
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant() {
  const value = useContext(TenantContext);
  if (!value) throw new Error('useTenant must be used inside TenantProvider');
  return value;
}
