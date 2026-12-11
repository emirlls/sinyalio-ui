import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { DeleteAccountCard } from '@/features/me/components/DeleteAccountCard';
import { MyDataCard } from '@/features/me/components/MyDataCard';
import { EmailPreferenceCard } from '@/features/notifications/components/EmailPreferenceCard';
import { PrivacyPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { PageHeader } from '@/shared/ui/States';
import { AccountProfileCard } from '../components/AccountProfileCard';
import { CityPreferenceCard } from '../components/CityPreferenceCard';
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
          <CityPreferenceCard />
          <ChangePasswordCard />
          <EmailPreferenceCard />
          <Can permission={PrivacyPermissions.Default}>
            <MyDataCard />
          </Can>
          <Can permission={PrivacyPermissions.Delete}>
            <DeleteAccountCard />
          </Can>
        </div>
      </div>
    </div>
  );
}
