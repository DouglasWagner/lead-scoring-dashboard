interface StatCardProps {
  label: string;
  value: number;
  accent?: string;
}

export function StatCard({ label, value, accent = 'bg-teal-500' }: StatCardProps) {
  return (
    <article className="panel relative overflow-hidden p-5">
      <div className={`absolute inset-y-0 left-0 w-1 ${accent}`} />
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-ink">{value}</p>
    </article>
  );
}
