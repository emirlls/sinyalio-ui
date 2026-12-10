import type { BadgeTone } from '@/shared/ui/Badge';
import { ModerationStatus, ReportStatus, type MyReport } from '../types';

export type ReportProgressKey =
  'draft' | 'inReview' | 'published' | 'rejected' | 'changesRequested' | 'withdrawn';

/**
 * One label for the owner, from the report's own status and the moderators' decision: the owner thinks in
 * "draft → in review → published", not in two separate state machines.
 */
export const reportProgress = ({
  status,
  moderationStatus,
}: Pick<MyReport, 'status' | 'moderationStatus'>): { key: ReportProgressKey; tone: BadgeTone } => {
  if (status === ReportStatus.Draft) {
    // A draft sent back by a moderator waits for the owner's changes.
    return moderationStatus === ModerationStatus.ChangesRequested
      ? { key: 'changesRequested', tone: 'warning' }
      : { key: 'draft', tone: 'neutral' };
  }
  if (status === ReportStatus.Withdrawn) return { key: 'withdrawn', tone: 'outline' };
  switch (moderationStatus) {
    case ModerationStatus.Approved:
      return { key: 'published', tone: 'success' };
    case ModerationStatus.Rejected:
      return { key: 'rejected', tone: 'danger' };
    case ModerationStatus.ChangesRequested:
      return { key: 'changesRequested', tone: 'warning' };
    default:
      return { key: 'inReview', tone: 'info' };
  }
};
