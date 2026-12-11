import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

/** A progress ring for a share (0..1) painted with the accent gradient, its caption in the middle. */
export function Ring({
  share,
  label,
  children,
  className,
}: {
  share: number;
  label: string;
  children?: ReactNode;
  className?: string;
}) {
  const degrees = Math.round(Math.min(1, Math.max(0, share)) * 360);
  return (
    <div role="img" aria-label={label} className={cn('relative grid size-28 place-items-center', className)}>
      <div
        className="ring-in absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(var(--accent-from), var(--accent-to) ${degrees}deg, var(--surface-3) 0)`,
          mask: 'radial-gradient(circle, transparent 62%, #000 63%)',
          WebkitMask: 'radial-gradient(circle, transparent 62%, #000 63%)',
        }}
      />
      <div className="relative text-center">{children}</div>
    </div>
  );
}
