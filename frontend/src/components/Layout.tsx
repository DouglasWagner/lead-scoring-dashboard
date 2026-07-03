import { FormEvent, ReactNode, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTenant } from '../context/TenantContext';
import { useCreateTenant, useTenants } from '../hooks/useTenants';
import { apiErrorMessage } from '../services/api';

export function Layout({ children }: { children: ReactNode }) {
  const { tenantId, setTenantId, hasTenants } = useTenant();
  const { data: tenants = [] } = useTenants();
  const createTenant = useCreateTenant();
  const [name, setName] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    createTenant.mutate(name, {
      onSuccess: (tenant) => {
        setTenantId(tenant.id);
        setName('');
        setShowCreate(false);
      },
    });
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-lg font-black text-white">S</div>
            <div><p className="font-bold tracking-tight text-ink">SignalScore</p><p className="text-xs text-slate-500">Lead intelligence</p></div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {hasTenants && <select className="field w-auto min-w-48" aria-label="Tenant" value={tenantId ?? ''} onChange={(event) => setTenantId(event.target.value)}>{tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}</select>}
            <button className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" onClick={() => setShowCreate((value) => !value)} type="button">+ Workspace</button>
          </div>
        </div>
        {showCreate && <form className="mx-auto flex max-w-7xl gap-2 px-5 pb-4 lg:px-8" onSubmit={submit}><input className="field max-w-sm" value={name} onChange={(event) => setName(event.target.value)} placeholder="Company name" minLength={2} required /><button className="button-primary" disabled={createTenant.isPending}>Create</button>{createTenant.isError && <p className="self-center text-sm text-rose-600">{apiErrorMessage(createTenant.error)}</p>}</form>}
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-7 md:grid-cols-[190px_1fr] lg:px-8">
        <aside>
          <nav className="flex gap-2 md:flex-col">
            {[['/', 'Dashboard'], ['/leads', 'Leads']].map(([to, label]) => (
              <NavLink end={to === '/'} key={to} to={to} className={({ isActive }) => `rounded-lg px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-ink text-white' : 'text-slate-600 hover:bg-white hover:text-ink'}`}>{label}</NavLink>
            ))}
          </nav>
          <div className="mt-8 hidden rounded-xl border border-teal-100 bg-teal-50 p-4 text-xs leading-relaxed text-teal-900 md:block"><p className="font-bold">Async scoring</p><p className="mt-1 text-teal-700">Events are persisted, queued, and processed independently by the worker.</p></div>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
