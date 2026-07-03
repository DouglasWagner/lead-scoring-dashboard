import { CreateLeadForm } from '../components/CreateLeadForm';
import { LeadTable } from '../components/LeadTable';
import { useTenant } from '../context/TenantContext';
import { useLeads } from '../hooks/useLeads';
import { apiErrorMessage } from '../services/api';

export function LeadsPage() {
  const { tenantId, hasTenants } = useTenant();
  const leads = useLeads(tenantId);

  if (!hasTenants || !tenantId) return <div className="panel p-10 text-center text-sm text-slate-500">Create a workspace above before adding leads.</div>;

  return (
    <div>
      <div><p className="text-sm font-semibold text-signal">Pipeline</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Leads</h1><p className="mt-2 text-slate-500">Create contacts and monitor their qualification score.</p></div>
      <section className="panel mt-7 p-5"><h2 className="mb-4 font-bold text-ink">Add a lead</h2><CreateLeadForm tenantId={tenantId} /></section>
      <section className="panel mt-6 overflow-hidden"><div className="flex items-center justify-between border-b border-slate-100 px-6 py-4"><h2 className="font-bold text-ink">All leads</h2>{leads.data && <span className="text-sm text-slate-500">{leads.data.length} total</span>}</div>{leads.isLoading ? <p className="p-10 text-center text-sm text-slate-500">Loading leads…</p> : leads.isError ? <p className="p-10 text-center text-sm text-rose-600">{apiErrorMessage(leads.error)}</p> : <LeadTable leads={leads.data ?? []} />}</section>
    </div>
  );
}
