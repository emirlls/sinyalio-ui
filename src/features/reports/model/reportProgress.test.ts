import { describe, expect, it } from 'vitest';
import { ModerationStatus, ReportStatus } from '../types';
import { reportProgress } from './reportProgress';

describe('reportProgress', () => {
  it.each([
    [ReportStatus.Draft, ModerationStatus.NotSubmitted, 'draft', 'neutral'],
    [ReportStatus.Draft, ModerationStatus.ChangesRequested, 'changesRequested', 'warning'],
    [ReportStatus.Submitted, ModerationStatus.Pending, 'inReview', 'info'],
    [ReportStatus.Submitted, ModerationStatus.Approved, 'published', 'success'],
    [ReportStatus.Submitted, ModerationStatus.Rejected, 'rejected', 'danger'],
    [ReportStatus.Submitted, ModerationStatus.ChangesRequested, 'changesRequested', 'warning'],
    [ReportStatus.Withdrawn, ModerationStatus.Pending, 'withdrawn', 'outline'],
  ] as const)('status %s with moderation %s reads as %s', (status, moderationStatus, key, tone) => {
    expect(reportProgress({ status, moderationStatus })).toEqual({ key, tone });
  });
});
