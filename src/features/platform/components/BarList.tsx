/** Labelled horizontal bars, longest first; bars grow in from the left. */
export function BarList({
  rows,
  empty,
}: {
  rows: { key: string; label: string; value: number }[];
  empty: string;
}) {
  if (rows.length === 0) return <p className="text-sm text-muted">{empty}</p>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => (
        <li key={row.key} className="text-sm">
          <div className="flex justify-between gap-3">
            <span className="truncate">{row.label}</span>
            <span className="tabular text-muted">{row.value}</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-3">
            <div
              className="h-full origin-left animate-grow-x rounded-full bg-accent-gradient"
              style={{ width: `${(row.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
