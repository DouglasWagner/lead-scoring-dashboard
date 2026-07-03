import { LeadEvent } from '../types';

const labels: Record<LeadEvent['eventType'], string> = {
  PRICING_PAGE_VIEWED: 'Pricing page viewed',
  FORM_SUBMITTED: 'Form submitted',
  EMAIL_OPENED: 'Email opened',
  DEMO_REQUESTED: 'Demo requested',
  CHECKOUT_STARTED: 'Checkout started',
};

export function EventHistory({ events }: { events: LeadEvent[] }) {
  if (!events.length) {
    return <p className="py-8 text-center text-sm text-slate-500">No behavior events recorded yet.</p>;
  }

  return (
    <ol className="divide-y divide-slate-100">
      {events.map((event) => (
        <li className="flex items-center justify-between gap-4 py-4" key={event.id}>
          <div>
            <p className="font-semibold text-slate-800">{labels[event.eventType]}</p>
            <p className="mt-1 text-xs text-slate-500">
              {new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(event.createdAt))}
            </p>
          </div>
          <div className="text-right">
            <p className="font-bold text-teal-700">+{event.scoreDelta}</p>
            <p className={`mt-1 text-xs font-medium ${event.processedAt ? 'text-emerald-600' : 'text-amber-600'}`}>
              {event.processedAt ? 'Processed' : 'Queued'}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
