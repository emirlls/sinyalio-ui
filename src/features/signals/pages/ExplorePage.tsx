import { ArrowRight, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { usePreferredCity } from '@/features/areas/model/preferredCity';
import { useCities } from '@/features/areas/queries';
import { useCategories } from '@/features/categories/queries';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { signalPath } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import { Button } from '@/shared/ui/Button';
import { Select } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader } from '@/shared/ui/States';
import type { SignalListRequest } from '../api';
import { SignalList, SignalRow } from '../components/SignalList';
import { SignalMap, type MapBounds } from '../components/SignalMap';
import { useMapMode } from '../model/mapMode';
import { areaBounds, boundsToQuery } from '../model/bounds';
import { periodStart, statusesFor, type PeriodFilter, type StatusFilter } from '../model/signalStatus';
import { useSignals } from '../queries';
import { MAX_MAP_RESULTS, type BoundsQuery } from '../types';

type View = 'map' | 'list';

/** Spec §5.1/§6.3: signals on a map or as a list, by place, category, status and time; open to everyone. */
export default function ExplorePage() {
  const { t } = useTranslation();
  useDocumentTitle(t('signals.exploreTitle'));
  const wide = useMediaQuery('(min-width: 768px)');
  const [view, setView] = useState<View>(wide ? 'map' : 'list');
  const cities = useCities();
  const categories = useCategories();
  const [preferredCity] = usePreferredCity();
  // Looking at another city here is a view choice; the account city changes only in Account.
  const [cityOverride, setCityOverride] = useState<string | null>(null);
  const cityId = cityOverride ?? preferredCity?.id ?? '';
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<StatusFilter>('open');
  const [period, setPeriod] = useState<PeriodFilter>('d90');
  const [mapBounds, setMapBounds] = useState<BoundsQuery | null>(null);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mapMode, setMapMode] = useMapMode();

  const city = cities.data?.find((c) => c.id === cityId);
  const focus = city?.bounds ?? null;
  // The list follows the map's box once there is one; before that (or on phones) the chosen city, else everywhere.
  const bounds = view === 'map' ? mapBounds : (mapBounds ?? (city ? areaBounds(city) : null));
  const from = useMemo(() => periodStart(period), [period]);
  const request: SignalListRequest = {
    ...(bounds ?? {}),
    categoryId: categoryId || undefined,
    statuses: statusesFor(status),
    from,
    ...(view === 'map' ? { skipCount: 0, maxResultCount: MAX_MAP_RESULTS } : pageRequest(page)),
  };
  const signals = useSignals(request, view === 'list' || mapBounds !== null);
  const selected = signals.data?.items.find((s) => s.id === selectedId);

  const resetPage = () => setPage(1);
  const changeBounds = (next: MapBounds) => {
    setMapBounds(boundsToQuery(next));
    resetPage();
  };

  return (
    <>
      <PageHeader
        title={t('signals.exploreTitle')}
        description={t('signals.exploreText')}
        actions={
          <Segmented
            value={view}
            onChange={setView}
            ariaLabel={t('signals.exploreTitle')}
            options={[
              { value: 'map', label: t('signals.viewMap') },
              { value: 'list', label: t('signals.viewList') },
            ]}
          />
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Select
          aria-label={t('signals.allCities')}
          value={cityId}
          onChange={(event) => {
            setCityOverride(event.target.value);
            setMapBounds(null);
            resetPage();
          }}
        >
          <option value="">{t('signals.allCities')}</option>
          {cities.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('signals.allCategories')}
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value);
            resetPage();
          }}
        >
          <option value="">{t('signals.allCategories')}</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.displayName}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('signals.period.all')}
          value={period}
          onChange={(event) => {
            setPeriod(event.target.value as PeriodFilter);
            resetPage();
          }}
        >
          {(['d7', 'd30', 'd90', 'all'] as const).map((value) => (
            <option key={value} value={value}>
              {t(`signals.period.${value}`)}
            </option>
          ))}
        </Select>
        <Segmented
          value={status}
          onChange={(value) => {
            setStatus(value);
            resetPage();
          }}
          className="flex [&>button]:flex-1"
          options={(['open', 'resolved', 'all'] as const).map((value) => ({
            value,
            label: t(`signals.filter.${value}`),
          }))}
        />
      </div>

      {view === 'map' ? (
        <div className="space-y-3">
          <div className="relative">
            <SignalMap
              signals={signals.data?.items ?? []}
              focus={focus}
              onBoundsChange={changeBounds}
              onSelect={setSelectedId}
              label={t('signals.exploreTitle')}
              mode={mapMode}
              className="h-[min(68dvh,640px)] min-h-96"
            />
            <Segmented
              value={mapMode}
              onChange={setMapMode}
              ariaLabel={t('signals.mapMode.label')}
              className="glass absolute top-3 left-3"
              options={[
                { value: 'points', label: t('signals.mapMode.points') },
                { value: 'heat', label: t('signals.mapMode.heat') },
              ]}
            />
            {selected && (
              <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-border bg-surface p-4 shadow-pop sm:right-auto sm:w-96">
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="absolute top-2 right-2"
                  aria-label={t('common.close')}
                  onClick={() => setSelectedId(null)}
                >
                  <X />
                </Button>
                <div className="pr-8">
                  <SignalRow signal={selected} />
                </div>
                <Link
                  to={signalPath(selected.id)}
                  className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  {t('signals.details')} <ArrowRight className="size-4" />
                </Link>
              </div>
            )}
          </div>
          {signals.data && signals.data.totalCount > signals.data.items.length && (
            <p className="text-sm text-muted">
              {t('signals.tooMany', { total: signals.data.totalCount, shown: signals.data.items.length })}
            </p>
          )}
          {signals.isError && <ErrorState error={signals.error} onRetry={() => signals.refetch()} />}
        </div>
      ) : signals.isPending ? (
        <PageLoader />
      ) : signals.isError ? (
        <ErrorState error={signals.error} onRetry={() => signals.refetch()} />
      ) : signals.data.items.length === 0 ? (
        <EmptyState title={t('signals.emptyTitle')} description={t('signals.emptyText')} />
      ) : (
        <>
          <SignalList signals={signals.data.items} />
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={signals.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </>
  );
}
