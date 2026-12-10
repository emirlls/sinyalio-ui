import { Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { getErrorMessage } from '@/shared/api/errors';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Switch } from '@/shared/ui/Switch';
import { useNotificationPreference, useUpdateNotificationPreference } from '../queries';

/** Mails about reports and followed signals; in-app notifications always stay on. */
export function EmailPreferenceCard() {
  const { t } = useTranslation();
  const preference = useNotificationPreference();
  const update = useUpdateNotificationPreference();

  return (
    <Card>
      <CardHeader icon={<Mail />} title={t('notifications.preference.title')} />
      <CardContent>
        <Switch
          checked={update.variables?.emailEnabled ?? preference.data?.emailEnabled ?? true}
          disabled={preference.isPending || update.isPending}
          onCheckedChange={(emailEnabled) =>
            update.mutate({ emailEnabled }, { onError: (error) => toast.error(getErrorMessage(error)) })
          }
          label={t('notifications.preference.email')}
          description={t('notifications.preference.emailHint')}
        />
      </CardContent>
    </Card>
  );
}
