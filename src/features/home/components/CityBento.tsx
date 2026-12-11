import { ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import type { PreferredCity } from '@/features/areas/model/preferredCity';
import { useCities } from '@/features/areas/queries';
import { SignalRow } from '@/features/signals/components/SignalList';
import { SignalMap } from '@/features/signals/components/SignalMap';
import { useMapMode } from '@/features/signals/model/mapMode';
import { useAreaStats, useSignals } from '@/features/signals/queries';
import { paths, signalPath } from '@/shared/config/paths';
import { BentoGrid } from '@/shared/ui/BentoGrid';
import { CountUp } from '@/shared/ui/motion/CountUp';
import { Ring } from '@/shared/ui/Ring';
import { Segmented } from '@/shared/ui/Segmented';
import { Spark } from '@/shared/ui/Spark';
import { Tile } from '@/shared/ui/Tile';
import { citySignalsRequest } from '../model/cityRequest';
import { resolvedShare } from '../model/areaStats';

const LIVE_COUNT = 4;
const noop = () => undefined;

/** "My city": the city's signals on a map, how many are open and growing, what was resolved and answered. */
export function CityBento({ city }: { city: PreferredCity | null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const cities = useCities();
  const [mapMode, setMapMode] = useMapMode();
  const area = cities.data?.find((c) => c.id === city?.id) ?? null;
  const signals = useSignals(citySignalsRequest(city?.id ?? null));
  const items = useMemo(() => signals.data?.items ?? [], [signals.data]);
  const stats = useAreaStats(city?.id ?? null).data;
  const facts = {
    open: stats?.open ?? 0,
    weeklySpark: stats?.newPerDay ?? [0, 0, 0, 0, 0, 0, 0],
    resolvedShare: stats ? resolvedShare(stats) : 0,
    resolvedVotes: stats?.resolvedVotes ?? 0,
    confirmedThisWeek: stats?.confirmedThisWeek ?? 0,
  };
  const newest = useMemo(
    () => [...items].sort((a, b) => b.firstObservedAt.localeCompare(a.firstObservedAt)).slice(0, LIVE_COUNT),
    [items],
  );
  const percent = (share: number) => `${Math.round(share * 100)}%`;

  return (
    <BentoGrid>
      <Tile
        span={3}
        rows={2}
        label={city?.name ?? t('signals.allCities')}
        actions={
          <Segmented
            value={mapMode}
            onChange={setMapMode}
            ariaLabel={t('signals.mapMode.label')}
            options={[
              { value: 'points', label: t('signals.mapMode.points') },
              { value: 'heat', label: t('signals.mapMode.heat') },
            ]}
          />
        }
      >
        <SignalMap
          signals={items}
          focus={area?.bounds ?? null}
          onBoundsChange={noop}
          onSelect={(id) => navigate(signalPath(id))}
          label={city?.name ?? t('signals.allCities')}
          mode={mapMode}
          className="h-72 lg:h-full lg:min-h-80"
        />
      </Tile>

      <Tile label={t('home.city.open')}>
        <div className="font-display text-4xl leading-none font-semibold tabular text-gradient">
          <CountUp value={facts.open} />
        </div>
        <Spark values={facts.weeklySpark} label={t('home.city.weekly')} className="mt-4" />
        <p className="mt-1 text-xs text-subtle">{t('home.city.weekly')}</p>
      </Tile>

      <Tile label={t('home.city.resolved')}>
        <div className="flex justify-center">
          <Ring share={facts.resolvedShare} label={t('home.city.resolved')}>
            <span className="font-display text-2xl font-semibold tabular">
              {percent(facts.resolvedShare)}
            </span>
          </Ring>
        </div>
      </Tile>

      <Tile span={2} label={t('home.city.live')} live>
        {newest.length === 0 ? (
          <p className="text-sm text-muted">{t('home.area.emptyText')}</p>
        ) : (
          <ul className="divide-y divide-border">
            {newest.map((s) => (
              <li key={s.id}>
                <Link
                  to={signalPath(s.id)}
                  className="block rounded-lg py-2.5 transition-colors hover:bg-surface-2/60"
                >
                  <SignalRow signal={s} />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link
          to={paths.explore}
          className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          {t('home.city.explore')} <ArrowRight className="size-4" />
        </Link>
      </Tile>

      <Tile label={t('home.city.resolvedVotes')}>
        <div className="font-display text-4xl leading-none font-semibold tabular text-gradient">
          <CountUp value={facts.resolvedVotes} />
        </div>
        <p className="mt-3 text-sm text-muted">{t('home.city.resolvedVotesText')}</p>
      </Tile>

      <Tile label={t('home.area.confirmedThisWeek')}>
        <div className="font-display text-4xl leading-none font-semibold tabular text-gradient">
          <CountUp value={facts.confirmedThisWeek} />
        </div>
      </Tile>
    </BentoGrid>
  );
}
