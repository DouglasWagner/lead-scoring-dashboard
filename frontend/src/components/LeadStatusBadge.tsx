import { LeadStatus } from '../types';

const styles: Record<LeadStatus, string> = {
  COLD: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  WARM: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  HOT: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}>
      {status}
    </span>
  );
}
