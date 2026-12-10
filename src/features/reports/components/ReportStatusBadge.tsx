import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import { reportProgress } from '../model/reportProgress';
import type { MyReport } from '../types';

export function ReportStatusBadge({ report }: { report: Pick<MyReport, 'status' | 'moderationStatus'> }) {
  const { t } = useTranslation();
  const { key, tone } = reportProgress(report);
  return <Badge tone={tone}>{t(`reports.progress.${key}`)}</Badge>;
}
