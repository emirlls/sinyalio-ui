import { toast } from 'sonner';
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
import { Button, ButtonLink } from '@/shared/ui/Button';
import { ModerationPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { MapView } from '@/shared/map/MapView';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState, PageHeader } from '@/shared/ui/States';
import { CaseHistory } from '../components/CaseHistory';
import { DecisionPanel, PublishedPanel, RevisePanel } from '../components/DecisionPanel';
import { ScreeningReasonChips } from '../components/ScreeningReasonChips';
import { moderationPhotos, useLiftProbation, useModerationReport } from '../queries';
import { ModerationCaseStatus, type ModerationReport } from '../types';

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
  const openCase = report.cases[0]?.status === ModerationCaseStatus.Open;
  // Rejected or handed back, or published with flags waiting: the decision can be changed.
  const revisable =
    report.moderationStatus === ModerationStatus.Rejected ||
    report.moderationStatus === ModerationStatus.ChangesRequested ||
    (published && openCase);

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
      {report.reasons !== 0 && (
        <div className="mb-4">
          <ScreeningReasonChips reasons={report.reasons} flagCount={report.cases[0]?.flagCount ?? 0} />
        </div>
      )}
      {report.ownerOnProbation && !own && <ProbationNotice report={report} />}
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
          {revisable && !own && (
            <Can permission={ModerationPermissions.Manage}>
              <RevisePanel report={report} />
            </Can>
          )}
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

/** The owner's reports all wait for a moderator; a moderator can give them a fresh start. */
function ProbationNotice({ report }: { report: ModerationReport }) {
  const { t } = useTranslation();
  const lift = useLiftProbation(report.id);
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info/25 bg-info-soft px-4 py-3 text-sm text-info">
      <span>{t('moderation.probation.notice')}</span>
      <Can permission={ModerationPermissions.Manage}>
        <Button
          size="sm"
          variant="secondary"
          loading={lift.isPending}
          onClick={() =>
            lift.mutate(report.ownerId, { onSuccess: () => toast.success(t('moderation.probation.lifted')) })
          }
        >
          {t('moderation.probation.lift')}
        </Button>
      </Can>
    </div>
  );
}
