import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';

const spans = {
  1: '',
  2: 'sm:col-span-2',
  3: 'sm:col-span-2 lg:col-span-3',
  4: 'sm:col-span-2 lg:col-span-4',
};
const heights = { 1: '', 2: 'lg:row-span-2' };

interface TileProps {
  /** Columns of the four-column desktop grid. */
  span?: 1 | 2 | 3 | 4;
  rows?: 1 | 2;
  label?: ReactNode;
  /** Marks figures that follow the platform as it changes. */
  live?: boolean;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** A glass tile of a bento grid; tiles rise in one after another. */
export function Tile({ span = 1, rows = 1, label, live, actions, className, children }: TileProps) {
  const { t } = useTranslation();
  return (
    <section
      className={cn('tile rise-in flex min-w-0 flex-col p-4 sm:p-5', spans[span], heights[rows], className)}
    >
      {(label || live || actions) && (
        <header className="mb-3 flex items-center justify-between gap-2">
          <h2 className="truncate text-sm font-medium text-muted">{label}</h2>
          <div className="flex shrink-0 items-center gap-2">
            {live && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                <span className="live-dot" aria-hidden="true" />
                {t('common.live')}
              </span>
            )}
            {actions}
          </div>
        </header>
      )}
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}
