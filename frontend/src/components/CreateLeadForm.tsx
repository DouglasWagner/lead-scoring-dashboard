import { FormEvent, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiErrorMessage } from '../services/api';
import { Lead } from '../types';

export function CreateLeadForm({ tenantId }: { tenantId: string }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const mutation = useMutation({
    mutationFn: async () =>
      (await api.post<Lead>('/leads', { tenantId, name, email })).data,
    onSuccess: () => {
      setName('');
      setEmail('');
      queryClient.invalidateQueries({ queryKey: ['leads', tenantId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats', tenantId] });
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <form className="grid gap-3 md:grid-cols-[1fr_1fr_auto]" onSubmit={submit}>
      <input className="field" value={name} onChange={(event) => setName(event.target.value)} placeholder="Lead name" minLength={2} required />
      <input className="field" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="lead@company.com" type="email" required />
      <button className="button-primary" disabled={mutation.isPending}> {mutation.isPending ? 'Creating…' : 'Create lead'} </button>
      {mutation.isError && <p className="text-sm text-rose-600 md:col-span-3">{apiErrorMessage(mutation.error)}</p>}
    </form>
  );
}
