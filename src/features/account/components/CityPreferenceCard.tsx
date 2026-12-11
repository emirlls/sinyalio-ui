import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CitySelect } from '@/features/areas/components/CitySelect';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';

/** The city kept on the account; the map, home page and report form open on it. */
export function CityPreferenceCard() {
  const { t } = useTranslation();
  return (
    <Card>
      <CardHeader icon={<MapPin />} title={t('account.city.title')} description={t('account.city.text')} />
      <CardContent>
        <CitySelect className="w-full" />
      </CardContent>
    </Card>
  );
}
