import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsAuthenticated } from '@/features/auth/queries';
import { useMyProfile, useUpdateMyProfile } from '@/features/me/queries';
import { safeStorage, storageKeys } from '@/shared/lib/storage';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { useBrowserCity } from '../model/preferredCity';
import { CitySelect } from './CitySelect';

/**
 * After sign-in: an account without a city takes the one chosen on this device; with neither, the person is asked
 * once. Skipping is remembered on this device.
 */
export function CityOnboardingDialog() {
  const { t } = useTranslation();
  const authenticated = useIsAuthenticated();
  const profile = useMyProfile(authenticated);
  const update = useUpdateMyProfile();
  const [browserCity] = useBrowserCity();
  const [skipped, setSkipped] = useState(() => safeStorage.get(storageKeys.cityPromptSkipped) === '1');
  const adopted = useRef(false);

  const missing = authenticated && profile.isSuccess && !profile.data.cityId;
  const { mutate } = update;
  useEffect(() => {
    if (missing && browserCity && !adopted.current) {
      adopted.current = true;
      mutate({ cityId: browserCity.id });
    }
  }, [missing, browserCity, mutate]);

  const skip = () => {
    safeStorage.set(storageKeys.cityPromptSkipped, '1');
    setSkipped(true);
  };

  return (
    <Dialog open={missing && !browserCity && !skipped} onOpenChange={(open) => !open && skip()}>
      <DialogContent
        title={t('areas.onboarding.title')}
        description={t('areas.onboarding.text')}
        closeLabel={t('common.close')}
        footer={
          <Button variant="ghost" onClick={skip}>
            {t('areas.onboarding.skip')}
          </Button>
        }
      >
        <CitySelect className="w-full" />
      </DialogContent>
    </Dialog>
  );
}
