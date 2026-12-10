import { useTranslation } from 'react-i18next';
import { useCategories } from '@/features/categories/queries';
import { signalPath } from '@/shared/config/paths';
import { formatRelative } from '@/shared/lib/datetime';
import { ListCard, ListRowLink } from '@/shared/ui/ListCard';
import type { SignalSummary } from '../types';
import { SignalStatusBadge } from './SignalStatusBadge';

export function SignalList({ signals }: { signals: SignalSummary[] }) {
  return (
    <ListCard>
      {signals.map((signal) => (
        <ListRowLink key={signal.id} to={signalPath(signal.id)}>
          <SignalRow signal={signal} />
        </ListRowLink>
      ))}
    </ListCard>
  );
}

/** Title, status and the numbers that say how shared the problem is. */
export function SignalRow({ signal }: { signal: SignalSummary }) {
  const { t } = useTranslation();
  const categories = useCategories();
  const category = categories.data?.find((c) => c.id === signal.categoryId)?.displayName;
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium break-words">{signal.title}</span>
        <SignalStatusBadge status={signal.status} />
      </div>
      <p className="mt-1 truncate text-sm text-muted">
        {[category, signal.areaPath].filter(Boolean).join(' · ')}
      </p>
      <p className="mt-0.5 text-xs text-subtle">
        {t('signals.reportCount', { count: signal.reportCount })} ·{' '}
        {t('signals.contributorCount', { count: signal.contributorCount })} ·{' '}
        {t('signals.lastSeen', { time: formatRelative(signal.lastObservedAt) })}
      </p>
    </>
  );
}
