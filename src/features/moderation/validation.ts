import type { TFunction } from 'i18next';
import { z } from 'zod';
import { MODERATION_NOTE_MAX_LENGTH, ModerationReason } from '@/features/reports/types';

/** Rejecting and unpublishing need a note only for the reason "other"; asking for changes always does. */
export type DecisionKind = 'reject' | 'requestEdit' | 'unpublish';

/**
 * A rejection or request for changes; mirrors ModerationManager: asking for changes always needs a note, and so
 * does the reason "other".
 */
export const decisionSchema = (t: TFunction, kind: DecisionKind) =>
  z
    .object({
      reason: z.enum(ModerationReason),
      note: z
        .string()
        .max(MODERATION_NOTE_MAX_LENGTH, t('validation.maxLength', { count: MODERATION_NOTE_MAX_LENGTH })),
    })
    .refine(
      (value) =>
        (kind !== 'requestEdit' && value.reason !== ModerationReason.Other) || value.note.trim().length > 0,
      {
        path: ['note'],
        message: t('moderation.validation.noteRequired'),
      },
    );

export type DecisionValues = z.input<ReturnType<typeof decisionSchema>>;
