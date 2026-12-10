import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import { signalStatusView } from '../model/signalStatus';
import type { SignalStatus } from '../types';

export function SignalStatusBadge({ status }: { status: SignalStatus }) {
  const { t } = useTranslation();
  const view = signalStatusView(status);
  return <Badge tone={view.tone}>{t(`signals.status.${view.key}`)}</Badge>;
}
