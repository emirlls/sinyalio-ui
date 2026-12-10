import { Landmark } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import { institutionStatusView } from '../model/institutionStatus';
import type { InstitutionStatus } from '../types';

export function InstitutionStatusBadge({ status }: { status: InstitutionStatus }) {
  const { t } = useTranslation();
  const view = institutionStatusView(status);
  return (
    <Badge tone={view.tone}>
      <Landmark aria-hidden="true" /> {t(`signals.institution.${view.key}`)}
    </Badge>
  );
}
