import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { localizationApi } from './api';
import { failureReason } from './failureReason';

/** Turns a failure code of a background job into the sentence the API has for it, in the current language. */
export const useFailureReason = () => {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const { data: texts } = useQuery({
    queryKey: ['server-texts', language],
    queryFn: () => localizationApi.getTexts(language),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  return useCallback(
    (code: string | null | undefined) =>
      failureReason(code, texts, (unknown) => t('errors.failedWithCode', { code: unknown })),
    [texts, t],
  );
};
