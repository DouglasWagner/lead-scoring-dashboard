import { FormEvent, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiErrorMessage } from '../services/api';
import { EventType, LeadEvent } from '../types';

const eventOptions: { value: EventType; label: string; score: number }[] = [
  { value: 'PRICING_PAGE_VIEWED', label: 'Pricing page viewed', score: 20 },
  { value: 'FORM_SUBMITTED', label: 'Form submitted', score: 40 },
  { value: 'EMAIL_OPENED', label: 'Email opened', score: 10 },
  { value: 'DEMO_REQUESTED', label: 'Demo requested', score: 50 },
  { value: 'CHECKOUT_STARTED', label: 'Checkout started', score: 35 },
];

export function CreateEventForm({ tenantId, leadId }: { tenantId: string; leadId: string }) {
  const queryClient = useQueryClient();
  const [eventType, setEventType] = useState<EventType>('PRICING_PAGE_VIEWED');
  const mutation = useMutation({
    mutationFn: async () =>
      (await api.post<LeadEvent>('/events', { tenantId, leadId, eventType })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lead', tenantId, leadId] });
      queryClient.invalidateQueries({ queryKey: ['leads', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats', tenantId] });
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <form className="space-y-3" onSubmit={submit}>
      <select className="field" value={eventType} onChange={(event) => setEventType(event.target.value as EventType)}>
        {eventOptions.map((option) => <option value={option.value} key={option.value}>{option.label} (+{option.score})</option>)}
      </select>
      <button className="button-primary w-full" disabled={mutation.isPending}>{mutation.isPending ? 'Sending…' : 'Send behavior event'}</button>
      {mutation.isSuccess && <p className="text-sm text-emerald-700">Event accepted. The worker is processing it.</p>}
      {mutation.isError && <p className="text-sm text-rose-600">{apiErrorMessage(mutation.error)}</p>}
    </form>
  );
}
