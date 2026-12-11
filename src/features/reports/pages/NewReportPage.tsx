import { MapPinPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { paths, reportPath } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Card, CardContent } from '@/shared/ui/Card';
import { PageHeader } from '@/shared/ui/States';
import { ReportForm } from '../components/ReportForm';
import { startPointFrom } from '../model/startPoint';
import { useCreateReport } from '../queries';

/** A new report is saved as a draft; photos and submitting follow on its page. */
export default function NewReportPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('reports.newTitle'));
  const navigate = useNavigate();
  const create = useCreateReport();
  const [params] = useSearchParams();
  const start = startPointFrom(params);

  return (
    <>
      <PageHeader
        icon={<MapPinPlus />}
        title={t('reports.newTitle')}
        description={t('reports.newText')}
        back={{ to: paths.myReports, label: t('reports.back') }}
      />
      <Card>
        <CardContent className="pt-6">
          <ReportForm
            start={start}
            pending={create.isPending}
            onSave={(values) =>
              create.mutate(values, {
                onSuccess: (report) => {
                  toast.success(t('reports.saved'));
                  navigate(reportPath(report.id), { replace: true });
                },
              })
            }
          />
        </CardContent>
      </Card>
    </>
  );
}
