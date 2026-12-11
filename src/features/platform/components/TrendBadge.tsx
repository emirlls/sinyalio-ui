import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { trend } from '../model/trend';

/** How a total moved against the previous period of the same length. */
export function TrendBadge({ current, previous }: { current: number; previous: number }) {
  const { t } = useTranslation();
  const { direction, percent } = trend(current, previous);
  const Icon = direction === 'up' ? ArrowUpRight : direction === 'down' ? ArrowDownRight : ArrowRight;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium',
        direction === 'up' && 'text-success',
        direction === 'down' && 'text-danger',
        direction === 'flat' && 'text-muted',
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {percent === null
        ? t('platformDashboard.trend.noBase', { previous })
        : t('platformDashboard.trend.change', {
            percent: percent > 0 ? `+${percent}` : `${percent}`,
            previous,
          })}
    </span>
  );
}
