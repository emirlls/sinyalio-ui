import { ClipboardList, MapPinPlus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths, reportPath } from '@/shared/config/paths';
import { ReportPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { ButtonLink } from '@/shared/ui/Button';
import { ListCard, ListRowLink } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader } from '@/shared/ui/States';
import { ReportStatusBadge } from '../components/ReportStatusBadge';
import { useMyReports } from '../queries';
import { ReportStatus } from '../types';

type Filter = ReportStatus | 'all';

export default function MyReportsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('reports.myTitle'));
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState(1);
  const reports = useMyReports(page, filter === 'all' ? null : filter);

  const newReport = (
    <Can permission={ReportPermissions.Manage}>
      <ButtonLink to={paths.newReport}>
        <MapPinPlus /> {t('nav.newReport')}
      </ButtonLink>
    </Can>
  );

  return (
    <>
      <PageHeader
        icon={<ClipboardList />}
        title={t('reports.myTitle')}
        description={t('reports.myText')}
        actions={newReport}
      />
      <Segmented<Filter>
        className="mb-4"
        ariaLabel={t('reports.myTitle')}
        value={filter}
        onChange={(next) => {
          setFilter(next);
          setPage(1);
        }}
        options={[
          { value: 'all', label: t('reports.filterAll') },
          ...Object.values(ReportStatus).map((status) => ({
            value: status,
            label: t(`reports.filter.${enumName(ReportStatus, status)}`),
          })),
        ]}
      />
      {reports.isPending ? (
        <PageLoader />
      ) : reports.isError ? (
        <ErrorState error={reports.error} onRetry={() => reports.refetch()} />
      ) : reports.data.items.length === 0 ? (
        <EmptyState
          icon={<MapPinPlus />}
          title={t('reports.emptyTitle')}
          description={t('reports.emptyText')}
          action={filter === 'all' ? newReport : undefined}
        />
      ) : (
        <>
          <ListCard>
            {reports.data.items.map((report) => (
              <ListRowLink key={report.id} to={reportPath(report.id)}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium break-words">{report.title}</span>
                  <ReportStatusBadge report={report} />
                </div>
                <p className="mt-1 truncate text-sm text-muted">
                  {report.areaPath} · {formatDate(report.submittedAt ?? report.creationTime)}
                </p>
              </ListRowLink>
            ))}
          </ListCard>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={reports.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </>
  );
}
