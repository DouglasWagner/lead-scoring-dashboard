import { Link, useParams } from 'react-router-dom';
import { CreateEventForm } from '../components/CreateEventForm';
import { EventHistory } from '../components/EventHistory';
import { LeadStatusBadge } from '../components/LeadStatusBadge';
import { useTenant } from '../context/TenantContext';
import { useLeadDetails } from '../hooks/useLeadDetails';
import { apiErrorMessage } from '../services/api';

export function LeadDetailsPage() {
  const { leadId } = useParams();
  const { tenantId } = useTenant();
  const lead = useLeadDetails(tenantId, leadId);

  if (!tenantId) return <div className="panel p-10 text-center text-sm text-slate-500">Select a workspace first.</div>;
  if (lead.isLoading) return <div className="panel p-10 text-center text-sm text-slate-500">Loading lead…</div>;
  if (lead.isError || !lead.data) return <div className="panel p-10 text-center text-sm text-rose-600">{lead.isError ? apiErrorMessage(lead.error) : 'Lead not found'}</div>;

  return (
    <div>
      <Link className="text-sm font-semibold text-signal" to="/leads">← Back to leads</Link>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="panel p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold text-signal">Lead profile</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">{lead.data.name}</h1><p className="mt-1 text-slate-500">{lead.data.email}</p></div><LeadStatusBadge status={lead.data.status} /></div><div className="mt-8 border-t border-slate-100 pt-5"><p className="text-sm text-slate-500">Current score</p><p className="mt-1 text-5xl font-black tracking-tight text-ink">{lead.data.score}</p></div></section>
          <section className="panel px-6"><div className="border-b border-slate-100 py-5"><h2 className="font-bold text-ink">Event history</h2><p className="mt-1 text-sm text-slate-500">Newest behavioral signals first</p></div><EventHistory events={lead.data.events ?? []} /></section>
        </div>
        <aside className="panel h-fit p-5"><h2 className="font-bold text-ink">Simulate behavior</h2><p className="mb-4 mt-1 text-sm leading-6 text-slate-500">Send an event to the async scoring pipeline.</p><CreateEventForm tenantId={tenantId} leadId={lead.data.id} /></aside>
      </div>
    </div>
  );
}
