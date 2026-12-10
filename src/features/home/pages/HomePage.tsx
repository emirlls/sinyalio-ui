import { useTranslation } from 'react-i18next';
import { useCurrentUserName } from '@/features/auth/queries';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { EmptyState } from '@/shared/ui/States';
import { MapPin } from 'lucide-react';

/** Signed-in start page; the map and the user's reports take its place in the next phases. */
export default function HomePage() {
  const { t } = useTranslation();
  const name = useCurrentUserName();
  useDocumentTitle(t('nav.home'));

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold">{t('home.greeting', { name })}</h1>
      <EmptyState icon={<MapPin />} title={t('home.soonTitle')} description={t('home.soonText')} />
    </div>
  );
}
