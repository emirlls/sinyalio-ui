import { CheckCheck, MapPinPlus, Shapes, Siren } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import type { Area } from '@/features/areas/types';
import { useCategories } from '@/features/categories/queries';
import { SignalList } from '@/features/signals/components/SignalList';
import { SignalMap } from '@/features/signals/components/SignalMap';
import { useAreaStats, useSignals } from '@/features/signals/queries';
import { MAX_MAP_RESULTS } from '@/features/signals/types';
import { paths, signalPath } from '@/shared/config/paths';
import { ButtonLink } from '@/shared/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { StatTile } from '@/shared/ui/StatTile';

const noop = () => undefined;

/** "Find your area": the chosen area on a map, what is going on there, and its signals. */
export function AreaSignals({ area }: { area: Area }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const categories = useCategories();
  const signals = useSignals({ areaId: area.id, skipCount: 0, maxResultCount: MAX_MAP_RESULTS });
  const items = useMemo(() => signals.data?.items ?? [], [signals.data]);
  const stats = useAreaStats(area.id);
  const categoryName = (id: string) => categories.data?.find((c) => c.id === id)?.displayName ?? '';
  const reportHere =
    area.latitude != null && area.longitude != null
      ? `${paths.newReport}?lat=${area.latitude}&lng=${area.longitude}`
      : paths.newReport;

  return (
    <div className="space-y-4">
      <SignalMap
        signals={items}
        focus={area.bounds}
        onBoundsChange={noop}
        onSelect={(id) => navigate(signalPath(id))}
        label={area.displayPath}
        className="h-72 sm:h-80"
      />

      {signals.isPending || stats.isPending ? (
        <Skeleton className="h-24" />
      ) : signals.isError || stats.isError ? (
        <ErrorState
          error={signals.error ?? stats.error}
          onRetry={() => void Promise.all([signals.refetch(), stats.refetch()])}
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatTile icon={<Siren />} label={t('home.area.open')} value={stats.data.open} />
            <StatTile
              icon={<Shapes />}
              label={t('home.area.topCategories')}
              value={
                stats.data.topCategories.length === 0 ? (
                  '—'
                ) : (
                  <span className="block space-y-1 font-sans text-sm font-normal">
                    {stats.data.topCategories.map((c) => (
                      <span key={c.categoryId} className="flex justify-between gap-2">
                        <span className="truncate">{categoryName(c.categoryId)}</span>
                        <span className="tabular text-muted">{c.count}</span>
                      </span>
                    ))}
                  </span>
                )
              }
            />
            <StatTile
              icon={<CheckCheck />}
              label={t('home.area.confirmedThisWeek')}
              value={stats.data.confirmedThisWeek}
            />
          </div>

          <div className="flex justify-end">
            <ButtonLink to={reportHere}>
              <MapPinPlus /> {t('home.area.reportHere')}
            </ButtonLink>
          </div>

          {items.length === 0 ? (
            <EmptyState title={t('home.area.emptyTitle')} description={t('home.area.emptyText')} />
          ) : (
            <SignalList signals={items} />
          )}
        </>
      )}
    </div>
  );
}
