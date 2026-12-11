import { Activity, Gauge } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useCategories } from '@/features/categories/queries';
import { screeningReasons } from '@/features/moderation/model/screeningReasons';
import { signalPath } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatRelative } from '@/shared/lib/datetime';
import { BentoGrid } from '@/shared/ui/BentoGrid';
import { CountUp } from '@/shared/ui/motion/CountUp';
import { Ring } from '@/shared/ui/Ring';
import { Segmented } from '@/shared/ui/Segmented';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState, PageHeader } from '@/shared/ui/States';
import { Tile } from '@/shared/ui/Tile';
import { ActivityChart } from '../components/ActivityChart';
import { BarList } from '../components/BarList';
import { TrendBadge } from '../components/TrendBadge';
import { usePlatformDashboard } from '../queries';
import { DashboardPeriod } from '../types';

const TOP_ROWS = 8;
const periods = [
  { value: DashboardPeriod.Week, key: 'week' },
  { value: DashboardPeriod.Month, key: 'month' },
  { value: DashboardPeriod.Year, key: 'year' },
] as const;

const Big = ({ children }: { children: ReactNode }) => (
  <div className="font-display text-4xl leading-none font-semibold tabular text-gradient">{children}</div>
);

/** The administrators' view of the whole platform: activity, where problems are, moderation and organizations. */
export default function PlatformDashboardPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.platformDashboard'));
  const [period, setPeriod] = useState<DashboardPeriod>(DashboardPeriod.Week);
  const dashboard = usePlatformDashboard(period);
  const categories = useCategories();
  const categoryName = (id: string) => categories.data?.find((c) => c.id === id)?.displayName ?? '';

  const minutes = (value: number | null) =>
    value === null
      ? t('platformDashboard.none')
      : value < 120
        ? t('platformDashboard.minutes', { count: Math.round(value) })
        : t('platformDashboard.hours', { count: Math.round(value / 60) });
  const hours = (value: number | null) =>
    value === null ? t('platformDashboard.none') : t('platformDashboard.hours', { count: Math.round(value) });

  const header = (
    <PageHeader
      icon={<Gauge />}
      title={t('nav.platformDashboard')}
      description={t('platformDashboard.text')}
      actions={
        <Segmented
          value={period}
          onChange={setPeriod}
          ariaLabel={t('platformDashboard.period.label')}
          options={periods.map((p) => ({ value: p.value, label: t(`platformDashboard.period.${p.key}`) }))}
        />
      }
    />
  );

  if (dashboard.isPending)
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  if (dashboard.isError)
    return (
      <>
        {header}
        <ErrorState error={dashboard.error} onRetry={() => dashboard.refetch()} />
      </>
    );
  const d = dashboard.data;
  const m = d.moderation;

  return (
    <>
      {header}
      <BentoGrid>
        <Tile label={t('platformDashboard.totals.reports')}>
          <Big>
            <CountUp value={d.totals.reports} />
          </Big>
          <div className="mt-3">
            <TrendBadge current={d.totals.reports} previous={d.totals.reportsPrevious} />
          </div>
        </Tile>
        <Tile label={t('platformDashboard.totals.newUsers')}>
          <Big>
            <CountUp value={d.totals.newUsers} />
          </Big>
          <div className="mt-3">
            <TrendBadge current={d.totals.newUsers} previous={d.totals.newUsersPrevious} />
          </div>
        </Tile>
        <Tile label={t('platformDashboard.totals.confirmations')}>
          <Big>
            <CountUp value={d.totals.confirmations} />
          </Big>
          <div className="mt-3">
            <TrendBadge current={d.totals.confirmations} previous={d.totals.confirmationsPrevious} />
          </div>
        </Tile>
        <Tile label={t('platformDashboard.totals.openSignals')} live>
          <Big>
            <CountUp value={d.totals.openSignals} />
          </Big>
          <p className="mt-3 text-xs text-muted">{t('platformDashboard.totals.openNow')}</p>
        </Tile>

        <Tile span={3} rows={2} label={t('platformDashboard.activity.title')}>
          <ActivityChart buckets={d.activity} period={period} />
        </Tile>
        <Tile rows={2} label={t('platformDashboard.growing.title')} className="sm:col-span-2 lg:col-span-1">
          {d.fastestGrowing.length === 0 ? (
            <p className="text-sm text-muted">{t('platformDashboard.growing.empty')}</p>
          ) : (
            <ol className="space-y-3">
              {d.fastestGrowing.map((s, index) => (
                <li key={s.signalId} className="flex items-start gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <Link
                      to={signalPath(s.signalId)}
                      className="block truncate text-sm font-medium hover:underline"
                    >
                      {s.title}
                    </Link>
                    <span className="text-xs text-muted">
                      {categoryName(s.categoryId)} ·{' '}
                      {t('platformDashboard.growing.gained', { count: s.gained })}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Tile>

        <Tile span={2} label={t('platformDashboard.byCity')}>
          <BarList
            empty={t('platformDashboard.empty')}
            rows={d.byCity
              .slice(0, TOP_ROWS)
              .map((c) => ({ key: c.cityId, label: c.cityName, value: c.signals }))}
          />
        </Tile>
        <Tile span={2} label={t('platformDashboard.byCategory')}>
          <BarList
            empty={t('platformDashboard.empty')}
            rows={d.byCategory
              .slice(0, TOP_ROWS)
              .map((c) => ({ key: c.categoryId, label: categoryName(c.categoryId), value: c.signals }))}
          />
        </Tile>

        <Tile label={t('platformDashboard.moderation.queue')}>
          {m.queueByReason.length === 0 ? (
            <p className="text-sm text-muted">{t('platformDashboard.moderation.queueEmpty')}</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {m.queueByReason.map((r) => (
                <li key={r.reason} className="flex justify-between gap-2">
                  <span>{t(`platformDashboard.reasons.${screeningReasons(r.reason)[0]}`)}</span>
                  <span className="tabular font-semibold">{r.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Tile>
        <Tile label={t('platformDashboard.moderation.autoPublished')}>
          <div className="flex flex-col items-center gap-2">
            <Ring share={m.autoPublishedShare} label={t('platformDashboard.moderation.autoPublished')}>
              <span className="font-display text-2xl font-semibold tabular">
                {Math.round(m.autoPublishedShare * 100)}%
              </span>
            </Ring>
            <p className="text-xs text-muted">
              {t('platformDashboard.moderation.ofDecisions', { auto: m.autoPublished, total: m.decisions })}
            </p>
          </div>
        </Tile>
        <Tile label={t('platformDashboard.moderation.decisionTime')}>
          <Big>{minutes(m.medianDecisionMinutes)}</Big>
          <p className="mt-3 text-xs text-muted">{t('platformDashboard.moderation.decisionTimeText')}</p>
        </Tile>
        <Tile label={t('platformDashboard.moderation.watch')}>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">{t('platformDashboard.moderation.openFlags')}</dt>
              <dd className="tabular font-semibold">
                <CountUp value={m.openFlags} />
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">{t('platformDashboard.moderation.onProbation')}</dt>
              <dd className="tabular font-semibold">
                <CountUp value={m.onProbation} />
              </dd>
            </div>
          </dl>
        </Tile>

        <Tile label={t('platformDashboard.organizations.actions')}>
          <Big>
            <CountUp value={d.organizations.actionsRecorded} />
          </Big>
        </Tile>
        <Tile label={t('platformDashboard.organizations.firstAction')}>
          <Big>{hours(d.organizations.medianHoursToFirstAction)}</Big>
          <p className="mt-3 text-xs text-muted">{t('platformDashboard.organizations.firstActionText')}</p>
        </Tile>
        <Tile span={2} label={t('platformDashboard.system.title')}>
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary">
              <Activity className="size-5" />
            </span>
            <div>
              <p className="text-sm font-medium">{t('platformDashboard.system.lastBackup')}</p>
              <p className="text-sm text-muted">
                {d.system.lastBackupAt
                  ? formatRelative(d.system.lastBackupAt)
                  : t('platformDashboard.system.unknown')}
              </p>
            </div>
          </div>
        </Tile>
      </BentoGrid>
    </>
  );
}
