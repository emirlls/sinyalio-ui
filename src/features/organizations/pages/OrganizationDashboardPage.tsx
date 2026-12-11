import { CalendarClock, CircleCheck, Hourglass, Layers, MapPinned, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCategories } from '@/features/categories/queries';
import { organizationPaths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { ButtonLink } from '@/shared/ui/Button';
import { BentoGrid } from '@/shared/ui/BentoGrid';
import { PageLoader } from '@/shared/ui/Spinner';
import { StatTile } from '@/shared/ui/StatTile';
import { EmptyState, ErrorState } from '@/shared/ui/States';
import { Tile } from '@/shared/ui/Tile';
import { InsightValue } from '../components/InsightValue';
import { TrendTable } from '../components/TrendTable';
import { useOrganizationContext } from '../organizationContext';
import { useOrganizationSummary, useOrganizationTrend } from '../queries';
import type { InsightCell } from '../types';

/** Product spec §11.4 / §12.2: the organization's areas at a glance, only in numbers that cannot single anyone out. */
export default function OrganizationDashboardPage() {
  const { t } = useTranslation();
  const { organization } = useOrganizationContext();
  useDocumentTitle(t('organization.tabs.dashboard'));
  const summary = useOrganizationSummary(organization.id);
  const trend = useOrganizationTrend(organization.id);
  const categories = useCategories();

  if (summary.isPending) return <PageLoader />;
  if (summary.isError) return <ErrorState error={summary.error} onRetry={() => summary.refetch()} />;
  const s = summary.data;
  if (!s.hasScope) {
    return (
      <EmptyState
        icon={<MapPinned />}
        title={t('organization.noScopeTitle')}
        description={t('organization.noScopeText')}
        action={
          <ButtonLink to={organizationPaths.areas} variant="secondary">
            <MapPinned /> {t('organization.tabs.areas')}
          </ButtonLink>
        }
      />
    );
  }

  /** Colour only says something about a number above zero. */
  const tone = (cell: InsightCell, color: 'warning' | 'danger' | 'success') =>
    cell.signalCount ? color : 'default';
  const value = (cell: InsightCell) =>
    cell.suppressed ? <InsightValue cell={cell} minGroupSize={s.minGroupSize} /> : cell.signalCount;
  const nameOf = (id: string) => categories.data?.find((c) => c.id === id)?.displayName ?? '';
  const byCategory = [...s.byCategory].sort(
    (a, b) => (b.signals.signalCount ?? -1) - (a.signals.signalCount ?? -1),
  );

  return (
    <div className="space-y-6">
      <BentoGrid aria-label={t('organization.summary.title')} className="grid-cols-2 lg:grid-cols-5">
        <StatTile
          icon={<Layers />}
          label={t('organization.summary.total')}
          value={value(s.total)}
          className="rise-in"
        />
        <StatTile
          icon={<Hourglass />}
          label={t('organization.summary.open')}
          value={value(s.open)}
          tone={tone(s.open, 'warning')}
          className="rise-in"
        />
        <StatTile
          icon={<Sparkles />}
          label={t('organization.summary.newThisWeek')}
          value={value(s.newThisWeek)}
          className="rise-in"
        />
        <StatTile
          icon={<CalendarClock />}
          label={t('organization.summary.longRunning')}
          value={value(s.longRunning)}
          tone={tone(s.longRunning, 'danger')}
          className="rise-in"
        />
        <StatTile
          icon={<CircleCheck />}
          label={t('organization.summary.resolved')}
          value={value(s.resolved)}
          tone={tone(s.resolved, 'success')}
          className="rise-in"
        />
      </BentoGrid>
      <p className="text-xs text-muted">{t('organization.privacyNote', { count: s.minGroupSize })}</p>
      <BentoGrid>
        <Tile span={3} label={t('organization.trend.title')}>
          <p className="mb-3 text-sm text-muted">{t('organization.trend.text')}</p>
          {trend.isPending ? (
            <PageLoader />
          ) : trend.isError ? (
            <ErrorState error={trend.error} onRetry={() => trend.refetch()} />
          ) : (
            <TrendTable trend={trend.data} minGroupSize={s.minGroupSize} />
          )}
        </Tile>
        <Tile label={t('organization.summary.byCategory')}>
          {byCategory.length === 0 ? (
            <p className="text-sm text-muted">{t('organization.trend.empty')}</p>
          ) : (
            <ul className="divide-y divide-border">
              {byCategory.map((c) => (
                <li key={c.categoryId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span>{nameOf(c.categoryId)}</span>
                  <span className="font-display text-base font-semibold tabular-nums">
                    <InsightValue cell={c.signals} minGroupSize={s.minGroupSize} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Tile>
      </BentoGrid>
    </div>
  );
}
