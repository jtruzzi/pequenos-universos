export function StatCard({
  label,
  value,
  icon
}: {
  label: string;
  value: string;
  icon: string;
}) {
  return (
    <article className="stat-card">
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
    </article>
  );
}
