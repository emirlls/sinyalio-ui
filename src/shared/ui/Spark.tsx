import { cn } from '@/shared/lib/cn';

/** Small bars for a short series (a week of days); bars grow in one after another. */
export function Spark({ values, label, className }: { values: number[]; label: string; className?: string }) {
  const max = Math.max(1, ...values);
  return (
    <div role="img" aria-label={label} className={cn('flex h-12 items-end gap-1', className)}>
      {values.map((value, index) => (
        <span
          key={index}
          className="grow-bar flex-1 rounded-t-sm bg-[linear-gradient(var(--accent-to),var(--accent-from))]"
          style={{ height: `${Math.max(6, (value / max) * 100)}%`, ['--stagger' as string]: index }}
        />
      ))}
    </div>
  );
}
