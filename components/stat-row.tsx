/** How the player's been doing, in a row of big numbers. */
export function StatRow({ stats }: { stats: { label: string; value: string | number }[] }) {
  return (
    <dl className="grid grid-cols-4 gap-2 text-center">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse">
          <dt className="text-sm font-medium text-muted">{s.label}</dt>
          <dd className="display text-3xl">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
