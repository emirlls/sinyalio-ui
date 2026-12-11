import { Pencil, Send, Trash2, Undo2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { editReportPath, paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { MapView } from '@/shared/map/MapView';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState, PageHeader } from '@/shared/ui/States';
import { AttachmentList } from '../components/AttachmentList';
import { ModerationNotice } from '../components/ModerationNotice';
import { ReportFacts } from '../components/ReportFacts';
import { SimilarSignalsCard } from '../components/SimilarSignalsCard';
import { ReportStatusBadge } from '../components/ReportStatusBadge';
import { useDeleteReport, useMyReport, useSubmitReport, useWithdrawReport } from '../queries';
import { ModerationStatus, ReportStatus, type MyReport } from '../types';

export default function ReportDetailPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const report = useMyReport(id);
  useDocumentTitle(report.data?.title ?? t('reports.myTitle'));

  if (report.isPending) return <PageLoader />;
  if (report.isError) return <ErrorState error={report.error} onRetry={() => report.refetch()} />;
  return <ReportDetail report={report.data} />;
}

function ReportDetail({ report }: { report: MyReport }) {
  const { t } = useTranslation();
  const isDraft = report.status === ReportStatus.Draft;

  return (
    <>
      <PageHeader
        title={report.title}
        eyebrow={<ReportStatusBadge report={report} />}
        back={{ to: paths.myReports, label: t('reports.back') }}
        actions={<ReportActions report={report} />}
      />
      <ModerationNotice report={report} />
      {isDraft && report.moderationStatus !== ModerationStatus.ChangesRequested && (
        <p className="mb-6 rounded-xl border border-info/25 bg-info-soft px-4 py-3 text-sm text-info">
          {t('reports.draftNotice')}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {isDraft && <SimilarSignalsCard reportId={report.id} />}
          <Card>
            <CardContent className="pt-6">
              <p className="text-[0.95rem] leading-relaxed whitespace-pre-line">{report.description}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader title={t('reports.photos')} />
            <CardContent>
              <AttachmentList report={report} editable={isDraft} />
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader title={t('reports.location')} description={report.areaPath} />
          <CardContent className="space-y-5">
            <MapView point={report} label={report.areaPath} />
            <ReportFacts report={report} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

/** Drafts are edited, submitted or deleted; a submitted report can only be withdrawn. */
function ReportActions({ report }: { report: MyReport }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const submit = useSubmitReport(report.id);
  const withdraw = useWithdrawReport(report.id);
  const remove = useDeleteReport();

  if (report.status === ReportStatus.Draft) {
    return (
      <>
        <Button
          variant="danger-ghost"
          loading={remove.isPending}
          onClick={async () => {
            const ok = await confirm({
              title: t('reports.deleteConfirmTitle'),
              description: t('reports.deleteConfirmText'),
              confirmLabel: t('reports.deleteDraft'),
              tone: 'danger',
            });
            if (ok)
              remove.mutate(report.id, {
                onSuccess: () => {
                  toast.success(t('reports.deleted'));
                  navigate(paths.myReports, { replace: true });
                },
              });
          }}
        >
          <Trash2 /> {t('reports.deleteDraft')}
        </Button>
        <ButtonLink to={editReportPath(report.id)} variant="secondary">
          <Pencil /> {t('reports.edit')}
        </ButtonLink>
        <Button
          loading={submit.isPending}
          onClick={async () => {
            const ok = await confirm({
              title: t('reports.submitConfirmTitle'),
              description: t('reports.submitConfirmText'),
              confirmLabel: t('reports.submit'),
            });
            if (ok)
              submit.mutate(undefined, {
                // Screening publishes most reports at once; a held one waits for a moderator.
                onSuccess: (submitted) =>
                  toast.success(
                    submitted.moderationStatus === ModerationStatus.Approved
                      ? t('reports.published')
                      : t('reports.submitted'),
                  ),
              });
          }}
        >
          {!submit.isPending && <Send />} {t('reports.submit')}
        </Button>
      </>
    );
  }

  if (report.status === ReportStatus.Submitted) {
    return (
      <Button
        variant="secondary"
        loading={withdraw.isPending}
        onClick={async () => {
          const ok = await confirm({
            title: t('reports.withdrawConfirmTitle'),
            description: t('reports.withdrawConfirmText'),
            confirmLabel: t('reports.withdraw'),
            tone: 'danger',
          });
          if (ok) withdraw.mutate(undefined, { onSuccess: () => toast.success(t('reports.withdrawn')) });
        }}
      >
        {!withdraw.isPending && <Undo2 />} {t('reports.withdraw')}
      </Button>
    );
  }

  return null;
}
