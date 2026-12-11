import { Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useDownloadMyData } from '../queries';

/** Product spec §13.2: a person can get a copy of what the platform holds about them. */
export function MyDataCard() {
  const { t } = useTranslation();
  const download = useDownloadMyData();

  return (
    <Card>
      <CardHeader icon={<Download />} title={t('me.data.title')} description={t('me.data.text')} />
      <CardContent>
        <Button variant="secondary" disabled={download.isPending} onClick={() => download.mutate(undefined)}>
          <Download /> {t('me.data.download')}
        </Button>
      </CardContent>
    </Card>
  );
}
