import { Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { reportPath } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Card, CardContent } from '@/shared/ui/Card';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState, PageHeader } from '@/shared/ui/States';
import { ReportForm } from '../components/ReportForm';
import { useMyReport, useUpdateReport } from '../queries';
import { ReportStatus } from '../types';

/** Only drafts can change; a submitted report opens its page instead. */
export default function EditReportPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('reports.editTitle'));
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const report = useMyReport(id);
  const update = useUpdateReport(id);

  if (report.isPending) return <PageLoader />;
  if (report.isError) return <ErrorState error={report.error} onRetry={() => report.refetch()} />;
  if (report.data.status !== ReportStatus.Draft) return <Navigate to={reportPath(id)} replace />;

  return (
    <>
      <PageHeader
        icon={<Pencil />}
        title={t('reports.editTitle')}
        description={report.data.title}
        back={{ to: reportPath(id), label: report.data.title }}
      />
      <Card>
        <CardContent className="pt-6">
          <ReportForm
            report={report.data}
            pending={update.isPending}
            onSave={(values) =>
              update.mutate(values, {
                onSuccess: () => {
                  toast.success(t('reports.saved'));
                  navigate(reportPath(id));
                },
              })
            }
          />
        </CardContent>
      </Card>
    </>
  );
}
