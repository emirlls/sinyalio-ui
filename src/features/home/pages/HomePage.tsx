import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AreaPicker } from '@/features/areas/components/AreaPicker';
import { CitySelect } from '@/features/areas/components/CitySelect';
import { usePreferredCity } from '@/features/areas/model/preferredCity';
import type { Area } from '@/features/areas/types';
import { useCurrentUserName } from '@/features/auth/queries';
import { CategoryGrid } from '@/features/categories/components/CategoryGrid';
import { OverviewCards } from '@/features/me/components/OverviewCards';
import { AreaSignals } from '../components/AreaSignals';
import { CityBento } from '../components/CityBento';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { SectionTitle } from '@/shared/ui/States';

/** Signed-in start page: the user's city, the areas to look at and the problems people report. */
export default function HomePage() {
  const { t } = useTranslation();
  const name = useCurrentUserName();
  const [city] = usePreferredCity();
  const [area, setArea] = useState<Area | null>(null);
  useDocumentTitle(t('nav.home'));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold">{t('home.greeting', { name })}</h1>
        <CitySelect className="min-w-52" />
      </div>

      <CityBento city={city} />

      <OverviewCards />

      <Card>
        <CardHeader title={t('home.areaTitle')} description={t('home.areaText')} />
        <CardContent>
          <AreaPicker
            key={city?.id ?? 'none'}
            value={area}
            onChange={setArea}
            initialCityId={city?.id ?? null}
          />
          {area && (
            <div className="mt-6">
              <AreaSignals area={area} />
            </div>
          )}
        </CardContent>
      </Card>

      <section className="space-y-4">
        <SectionTitle>{t('categories.title')}</SectionTitle>
        <CategoryGrid />
      </section>
    </div>
  );
}
