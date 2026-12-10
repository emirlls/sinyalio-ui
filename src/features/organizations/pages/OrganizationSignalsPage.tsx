import { Download, Landmark, ListChecks } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useCategories } from '@/features/categories/queries';
import { InstitutionStatusBadge } from '@/features/signals/components/InstitutionStatusBadge';
import { SignalRow } from '@/features/signals/components/SignalList';
import { periodStart, signalStatusView, type PeriodFilter } from '@/features/signals/model/signalStatus';
import { InstitutionStatus, SignalStatus, type SignalSummary } from '@/features/signals/types';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { signalPath } from '@/shared/config/paths';
import { InstitutionActionPermissions, OrganizationInsightPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Select } from '@/shared/ui/Form';
import { ListCard, ListRow } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState } from '@/shared/ui/States';
import { Toolbar } from '@/shared/ui/Toolbar';
import { SignalActionsDialog } from '../components/SignalActionsDialog';
import { useOrganizationContext } from '../organizationContext';
import { useExportSignals, useOrganizationSignals } from '../queries';
import type { OrganizationSignalFilter } from '../types';

const periods: PeriodFilter[] = ['d7', 'd30', 'd90', 'all'];

/** Product spec §5.4: the signals in the organization's areas, filtered, exported and acted on. */
export default function OrganizationSignalsPage() {
  const { t } = useTranslation();
  const { organization, permissions } = useOrganizationContext();
  useDocumentTitle(t('organization.tabs.signals'));
  const categories = useCategories();
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [page, setPage] = useState(1);
  const [acting, setActing] = useState<SignalSummary | null>(null);

  // `from` is fixed when the period is chosen; recomputing it every render would refetch without end.
  const filter = useMemo<OrganizationSignalFilter>(
    () => ({
      categoryId: categoryId || undefined,
      status: status === '' ? undefined : (Number(status) as SignalStatus),
      from: periodStart(period),
    }),
    [categoryId, status, period],
  );
  const signals = useOrganizationSignals(organization.id, filter, page);
  const exportSignals = useExportSignals(organization.id);
  const change =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  return (
    <div className="space-y-4">
      <Toolbar>
        <Select
          aria-label={t('organization.filters.category')}
          value={categoryId}
          onChange={(e) => change(setCategoryId)(e.target.value)}
        >
          <option value="">{t('signals.allCategories')}</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.displayName}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('organization.filters.status')}
          value={status}
          onChange={(e) => change(setStatus)(e.target.value)}
        >
          <option value="">{t('organization.filters.anyStatus')}</option>
          {Object.values(SignalStatus).map((s) => (
            <option key={s} value={s}>
              {t(`signals.status.${signalStatusView(s).key}`)}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('organization.filters.period')}
          value={period}
          onChange={(e) => change(setPeriod)(e.target.value as PeriodFilter)}
        >
          {periods.map((p) => (
            <option key={p} value={p}>
              {t(`signals.period.${p}`)}
            </option>
          ))}
        </Select>
        {permissions.has(OrganizationInsightPermissions.Export) && (
          <Button
            variant="secondary"
            className="sm:ml-auto"
            disabled={exportSignals.isPending}
            onClick={() => exportSignals.mutate(filter)}
          >
            <Download /> {t('organization.export')}
          </Button>
        )}
      </Toolbar>
      {signals.isPending ? (
        <PageLoader />
      ) : signals.isError ? (
        <ErrorState error={signals.error} onRetry={() => signals.refetch()} />
      ) : signals.data.items.length === 0 ? (
        <EmptyState
          icon={<ListChecks />}
          title={t('organization.signalsEmptyTitle')}
          description={t('organization.signalsEmptyText')}
        />
      ) : (
        <>
          <ListCard>
            {signals.data.items.map((signal) => (
              <ListRow key={signal.id} className="flex-col items-stretch sm:flex-row sm:items-center">
                <Link to={signalPath(signal.id)} className="min-w-0 flex-1 hover:text-primary">
                  <SignalRow signal={signal} />
                </Link>
                <div className="flex shrink-0 items-center gap-2">
                  {signal.institutionStatus !== InstitutionStatus.None && (
                    <InstitutionStatusBadge status={signal.institutionStatus} />
                  )}
                  <Button size="sm" variant="secondary" onClick={() => setActing(signal)}>
                    <Landmark /> {t('organization.actions.open')}
                  </Button>
                </div>
              </ListRow>
            ))}
          </ListCard>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={signals.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
      {acting && (
        <SignalActionsDialog
          tenantId={organization.id}
          signal={acting}
          canRecord={permissions.has(InstitutionActionPermissions.Manage)}
          onClose={() => setActing(null)}
        />
      )}
    </div>
  );
}
