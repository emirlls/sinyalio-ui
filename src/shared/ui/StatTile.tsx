import type { ReactNode } from 'react';
import { CountUp } from './motion/CountUp';
import { cn } from '@/shared/lib/cn';

export const StatTile = ({
  label,
  value,
  hint,
  icon,
  tone = 'default',
  className,
}: {
  label: ReactNode;
  /** Numbers count up when they appear; anything else is shown as given. */
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: 'default' | 'success' | 'warning' | 'danger';
  className?: string;
}) => (
  <div className={cn('tile relative overflow-hidden p-4 sm:p-5', className)}>
    <div className="flex items-center justify-between gap-2 text-sm text-muted">
      <span className="truncate">{label}</span>
      {icon && (
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary [&_svg]:size-4">
          {icon}
        </span>
      )}
    </div>
    <div
      className={cn(
        'mt-3 font-display text-3xl leading-none font-semibold tabular',
        tone === 'default' && typeof value === 'number' && 'text-gradient',
        tone === 'success' && 'text-success',
        tone === 'warning' && 'text-warning',
        tone === 'danger' && 'text-danger',
      )}
    >
      {typeof value === 'number' ? <CountUp value={value} /> : value}
    </div>
    {hint && <div className="mt-2 text-xs text-muted">{hint}</div>}
  </div>
);
