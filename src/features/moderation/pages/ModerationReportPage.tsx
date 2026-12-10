import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { useCurrentUser } from '@/features/auth/queries';
import { Can } from '@/features/auth/components/Can';
import { AttachmentList } from '@/features/reports/components/AttachmentList';
import { ModerationNotice } from '@/features/reports/components/ModerationNotice';
import { ReportFacts } from '@/features/reports/components/ReportFacts';
import { ReportStatusBadge } from '@/features/reports/components/ReportStatusBadge';
import { ModerationStatus, ReportStatus } from '@/features/reports/types';
import { paths, signalPath } from '@/shared/config/paths';
import { ButtonLink } from '@/shared/ui/Button';
import { ModerationPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { MapView } from '@/shared/map/MapView';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState, PageHeader } from '@/shared/ui/States';
import { CaseHistory } from '../components/CaseHistory';
import { DecisionPanel, PublishedPanel } from '../components/DecisionPanel';
import { moderationPhotos, useModerationReport } from '../queries';
import type { ModerationReport } from '../types';

export default function ModerationReportPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const report = useModerationReport(id);
  useDocumentTitle(report.data?.title ?? t('moderation.title'));

  if (report.isPending) return <PageLoader />;
  if (report.isError) return <ErrorState error={report.error} onRetry={() => report.refetch()} />;
  return <ReportReview report={report.data} />;
}

/** The whole report, its exact place included, beside the decision. */
function ReportReview({ report }: { report: ModerationReport }) {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const pending =
    report.status === ReportStatus.Submitted && report.moderationStatus === ModerationStatus.Pending;
  const own = user?.id === report.ownerId;
  const published =
    report.status === ReportStatus.Submitted && report.moderationStatus === ModerationStatus.Approved;

  return (
    <>
      <PageHeader
        title={report.title}
        eyebrow={<ReportStatusBadge report={report} />}
        back={{ to: paths.moderation, label: t('moderation.back') }}
        actions={
          report.signalId && (
            <ButtonLink to={signalPath(report.signalId)} variant="secondary">
              {t('moderation.viewSignal')}
            </ButtonLink>
          )
        }
      />
      <ModerationNotice report={report} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <p className="text-[0.95rem] leading-relaxed whitespace-pre-line">{report.description}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader title={t('reports.photos')} />
            <CardContent>
              <AttachmentList report={report} editable={false} source={moderationPhotos} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader title={t('moderation.history')} />
            <CardContent>
              <CaseHistory cases={report.cases} />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          {pending &&
            (own ? (
              <p className="rounded-xl border border-info/25 bg-info-soft px-4 py-3 text-sm text-info">
                {t('moderation.ownReportNotice')}
              </p>
            ) : (
              <Can permission={ModerationPermissions.Manage}>
                <DecisionPanel report={report} />
              </Can>
            ))}
          {published && !own && (
            <Can permission={ModerationPermissions.Manage}>
              <PublishedPanel report={report} />
            </Can>
          )}
          <Card>
            <CardHeader title={t('reports.location')} description={report.areaPath} />
            <CardContent className="space-y-5">
              <MapView point={report} label={report.areaPath} />
              <ReportFacts report={report} />
              <p className="text-sm">
                <span className="text-muted">{t('moderation.owner')}:</span> {report.ownerUserName ?? '—'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
