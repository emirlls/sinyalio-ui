import { enumName, enumValues } from '@/shared/lib/enums';
import { ModerationReason } from '../types';

/** Every reason, in the API's order (select options). */
export const moderationReasons = enumValues(ModerationReason);

/** The translation key under `reports.reasons`. */
export const moderationReasonKey = (reason: ModerationReason) => enumName(ModerationReason, reason);
