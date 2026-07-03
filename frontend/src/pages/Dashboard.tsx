import { useTenant } from '../context/TenantContext';
import { useDashboardStats } from '../hooks/useDashboardStats';
import { apiErrorMessage } from '../services/api';
import { StatCard } from '../components/StatCard';

export function Dashboard() {
  const { tenantId, hasTenants, isLoading: tenantsLoading } = useTenant();
  const stats = useDashboardStats(tenantId);

  if (tenantsLoading) return <PageMessage text="Loading workspaces…" />;
  if (!hasTenants) return <PageMessage text="Create a workspace above to start scoring leads." />;
  if (stats.isLoading) return <PageMessage text="Loading dashboard…" />;
  if (stats.isError) return <PageMessage text={apiErrorMessage(stats.error)} error />;

  const cards = [
    ['Total leads', stats.data?.totalLeads ?? 0, 'bg-slate-500'],
    ['Hot leads', stats.data?.hotLeads ?? 0, 'bg-rose-500'],
    ['Warm leads', stats.data?.warmLeads ?? 0, 'bg-amber-500'],
    ['Cold leads', stats.data?.coldLeads ?? 0, 'bg-sky-500'],
    ['Average score', stats.data?.averageScore ?? 0, 'bg-violet-500'],
    ['Events processed', stats.data?.eventsProcessed ?? 0, 'bg-emerald-500'],
  ] as const;

  return (
    <div>
      <div><p className="text-sm font-semibold text-signal">Overview</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Lead scoring dashboard</h1><p className="mt-2 text-slate-500">A live view of qualification signals across this workspace.</p></div>
      <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{cards.map(([label, value, accent]) => <StatCard key={label} label={label} value={value} accent={accent} />)}</section>
      <section className="panel mt-6 p-6"><div className="flex items-start gap-4"><div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_0_5px_rgba(16,185,129,0.12)]" /><div><h2 className="font-bold text-ink">Processing pipeline active</h2><p className="mt-1 text-sm leading-6 text-slate-500">New behavior events are accepted immediately and processed by BullMQ. Dashboard values refresh every few seconds to reveal the asynchronous update.</p></div></div></section>
    </div>
  );
}

function PageMessage({ text, error = false }: { text: string; error?: boolean }) {
  return <div className={`panel p-10 text-center text-sm ${error ? 'text-rose-600' : 'text-slate-500'}`}>{text}</div>;
}
