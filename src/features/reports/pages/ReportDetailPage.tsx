import { Pencil, Send, Trash2, Undo2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { useCategories } from '@/features/categories/queries';
import { editReportPath, paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime } from '@/shared/lib/datetime';
import { MapView } from '@/shared/map/MapView';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState, PageHeader } from '@/shared/ui/States';
import { AttachmentList } from '../components/AttachmentList';
import { ReportStatusBadge } from '../components/ReportStatusBadge';
import { useDeleteReport, useMyReport, useSubmitReport, useWithdrawReport } from '../queries';
import { ReportStatus, ReportVisibility, type MyReport } from '../types';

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
      {isDraft && (
        <p className="mb-6 rounded-xl border border-info/25 bg-info-soft px-4 py-3 text-sm text-info">
          {t('reports.draftNotice')}
        </p>
      )}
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

function ReportFacts({ report }: { report: MyReport }) {
  const { t } = useTranslation();
  const categories = useCategories();
  const category = categories.data?.find((c) => c.id === report.categoryId);
  const subCategory = category?.children.find((c) => c.id === report.subCategoryId);

  const facts: [string, ReactNode][] = [
    [t('reports.category'), [category?.displayName, subCategory?.displayName].filter(Boolean).join(' · ')],
    [t('reports.observed'), formatDateTime(report.observedAt)],
    [
      t('reports.visibility'),
      report.visibility === ReportVisibility.Public
        ? t('reports.visibilityPublic')
        : t('reports.visibilityPrivate'),
    ],
    [t('reports.created'), formatDateTime(report.creationTime)],
  ];
  if (report.submittedAt) facts.push([t('reports.submittedAt'), formatDateTime(report.submittedAt)]);
  if (report.withdrawnAt) facts.push([t('reports.progress.withdrawn'), formatDateTime(report.withdrawnAt)]);

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {facts.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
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
            if (ok) submit.mutate(undefined, { onSuccess: () => toast.success(t('reports.submitted')) });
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
