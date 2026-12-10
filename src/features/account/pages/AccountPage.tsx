import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmailPreferenceCard } from '@/features/notifications/components/EmailPreferenceCard';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { PageHeader } from '@/shared/ui/States';
import { AccountProfileCard } from '../components/AccountProfileCard';
import { ChangePasswordCard } from '../components/ChangePasswordCard';

export default function AccountPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('account.title'));

  return (
    <div>
      <PageHeader icon={<Settings />} title={t('account.title')} description={t('account.subtitle')} />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <AccountProfileCard />
        <div className="space-y-6">
          <ChangePasswordCard />
          <EmailPreferenceCard />
        </div>
      </div>
    </div>
  );
}
