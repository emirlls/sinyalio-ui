import { describe, expect, it } from 'vitest';
import { en } from '@/shared/i18n/locales/en';
import { tr } from '@/shared/i18n/locales/tr';
import { ModerationReason } from '../types';
import { moderationReasonKey, moderationReasons } from './moderationReasons';

describe('moderation reasons', () => {
  it('lists every reason the API knows, in its order', () => {
    expect(moderationReasons).toEqual(Object.values(ModerationReason));
  });

  it('has a label for every reason in both languages', () => {
    for (const reason of moderationReasons) {
      const key = moderationReasonKey(reason);
      expect(tr.reports.reasons[key]).toBeTruthy();
      expect(en.reports.reasons[key]).toBeTruthy();
    }
  });
});
