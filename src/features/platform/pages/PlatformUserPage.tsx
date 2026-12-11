import { ClipboardList, ExternalLink, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { ReportStatusBadge } from '@/features/reports/components/ReportStatusBadge';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths, signalPath } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate, formatDateTime } from '@/shared/lib/datetime';
import { Badge } from '@/shared/ui/Badge';
import { Card, CardContent } from '@/shared/ui/Card';
import { ListCard, ListRow } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader, SectionTitle } from '@/shared/ui/States';
import { RoleBadges } from '../components/RoleBadges';
import { displayName } from '../model/displayName';
import { usePlatformUser, usePlatformUserReports } from '../queries';

/** Administrators only: one user account and every report its owner has, drafts and exact places included. */
export default function PlatformUserPage() {
  const { id = '' } = useParams();
  const { t } = useTranslation();
  const user = usePlatformUser(id);
  useDocumentTitle(user.data ? displayName(user.data) : t('platformUsers.title'));
  const back = { to: paths.platformUsers, label: t('platformUsers.title') };

  if (user.isPending) return <PageLoader />;
  if (user.isError) {
    return (
      <>
        <PageHeader back={back} title={t('platformUsers.title')} />
        <ErrorState error={user.error} onRetry={() => user.refetch()} />
      </>
    );
  }

  const facts: [string, string][] = [
    [t('platformUsers.facts.userName'), user.data.userName],
    [t('platformUsers.facts.email'), user.data.email],
    [t('platformUsers.facts.joined'), formatDate(user.data.creationTime)],
    [t('platformUsers.facts.reports'), String(user.data.reportCount)],
  ];

  return (
    <>
      <PageHeader back={back} icon={<UserRound />} title={displayName(user.data)}>
        <div className="mt-3 flex flex-wrap gap-2">
          <RoleBadges roles={user.data.roles} />
          {!user.data.isActive && <Badge tone="danger">{t('platformUsers.inactive')}</Badge>}
          {!user.data.emailConfirmed && <Badge tone="warning">{t('platformUsers.unconfirmed')}</Badge>}
        </div>
      </PageHeader>
      <Card className="mb-8">
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="mt-0.5 font-medium break-all">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
      <SectionTitle>{t('platformUsers.reportsTitle')}</SectionTitle>
      <UserReports userId={id} />
    </>
  );
}

function UserReports({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const reports = usePlatformUserReports(userId, page);

  if (reports.isPending) return <PageLoader />;
  if (reports.isError) return <ErrorState error={reports.error} onRetry={() => reports.refetch()} />;
  if (reports.data.items.length === 0) {
    return <EmptyState icon={<ClipboardList />} title={t('platformUsers.noReports')} />;
  }

  return (
    <>
      <ListCard>
        {reports.data.items.map((report) => (
          <ListRow key={report.id}>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium break-words">{report.title}</span>
                <ReportStatusBadge report={report} />
                {report.signalId && (
                  <Link
                    to={signalPath(report.signalId)}
                    className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    {t('platformUsers.viewSignal')}
                    <ExternalLink className="size-3.5" />
                  </Link>
                )}
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted">{report.description}</p>
              <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-subtle">
                <span>{report.areaPath}</span>
                <span>{t('platformUsers.createdAt', { time: formatDateTime(report.creationTime) })}</span>
              </p>
            </div>
          </ListRow>
        ))}
      </ListCard>
      <Pagination
        page={page}
        pageSize={DEFAULT_PAGE_SIZE}
        totalCount={reports.data.totalCount}
        onPageChange={setPage}
      />
    </>
  );
}
