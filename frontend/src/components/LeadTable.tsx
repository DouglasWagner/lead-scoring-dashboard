import { Link } from 'react-router-dom';
import { Lead } from '../types';
import { LeadStatusBadge } from './LeadStatusBadge';

export function LeadTable({ leads }: { leads: Lead[] }) {
  if (!leads.length) {
    return (
      <div className="px-6 py-14 text-center">
        <p className="font-semibold text-slate-700">No leads yet</p>
        <p className="mt-1 text-sm text-slate-500">Create your first lead using the form above.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-6 py-3.5 font-semibold">Lead</th>
            <th className="px-6 py-3.5 font-semibold">Score</th>
            <th className="px-6 py-3.5 font-semibold">Status</th>
            <th className="px-6 py-3.5 font-semibold">Created</th>
            <th className="px-6 py-3.5 text-right font-semibold">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {leads.map((lead) => (
            <tr key={lead.id} className="transition hover:bg-slate-50/70">
              <td className="px-6 py-4">
                <p className="font-semibold text-slate-900">{lead.name}</p>
                <p className="mt-0.5 text-slate-500">{lead.email}</p>
              </td>
              <td className="px-6 py-4 text-lg font-bold text-ink">{lead.score}</td>
              <td className="px-6 py-4"><LeadStatusBadge status={lead.status} /></td>
              <td className="px-6 py-4 text-slate-500">
                {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(lead.createdAt))}
              </td>
              <td className="px-6 py-4 text-right">
                <Link className="font-semibold text-signal hover:text-teal-900" to={`/leads/${lead.id}`}>
                  View details →
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
