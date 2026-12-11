import { useTranslation } from 'react-i18next';
import { Select } from '@/shared/ui/Form';
import { usePreferredCity } from '../model/preferredCity';
import { useCities } from '../queries';

/** Picks the city the pages show, remembered on this device. */
export function CitySelect({ className }: { className?: string }) {
  const { t } = useTranslation();
  const cities = useCities();
  const [city, setCity] = usePreferredCity();

  return (
    <Select
      className={className}
      aria-label={t('areas.city')}
      value={city?.id ?? ''}
      disabled={cities.isPending}
      onChange={(e) => {
        const next = cities.data?.find((c) => c.id === e.target.value);
        setCity(next ? { id: next.id, name: next.name } : null);
      }}
    >
      <option value="">{t('areas.allCities')}</option>
      {cities.data?.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </Select>
  );
}
