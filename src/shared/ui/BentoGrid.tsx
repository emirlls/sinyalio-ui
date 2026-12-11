import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

/** Overview pages lay their tiles on this grid: one column on phones, two on tablets, four on desktops. */
export const BentoGrid = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('bento grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4', className)} {...props} />
);
