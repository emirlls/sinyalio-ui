import type { BadgeTone } from '@/shared/ui/Badge';
import { InstitutionStatus } from '../types';

export type InstitutionStatusKey = 'none' | 'acknowledged' | 'inProgress' | 'resolved';

const views: Record<InstitutionStatus, { key: InstitutionStatusKey; tone: BadgeTone }> = {
  [InstitutionStatus.None]: { key: 'none', tone: 'neutral' },
  [InstitutionStatus.Acknowledged]: { key: 'acknowledged', tone: 'info' },
  [InstitutionStatus.InProgress]: { key: 'inProgress', tone: 'warning' },
  [InstitutionStatus.Resolved]: { key: 'resolved', tone: 'success' },
};

/** The label key (under `signals.institution`) and badge tone of what an institution says it does. */
export const institutionStatusView = (status: InstitutionStatus) => views[status];

/** The statuses an institution can record, in the order work goes. */
export const recordableInstitutionStatuses = [
  InstitutionStatus.Acknowledged,
  InstitutionStatus.InProgress,
  InstitutionStatus.Resolved,
] as const;
