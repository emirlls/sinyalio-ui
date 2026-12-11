import type { MyReport } from '@/features/reports/types';
export const DashboardPeriod = { Week: 0, Month: 1, Year: 2 } as const;
export type DashboardPeriod = (typeof DashboardPeriod)[keyof typeof DashboardPeriod];

/** Screening reasons as bit flags, as the server sends them. */
export type ScreeningReason = 1 | 2 | 4 | 8 | 16;

export interface ActivityBucket {
  date: string;
  reports: number;
  newUsers: number;
  confirmations: number;
}

export interface PlatformTotals {
  reports: number;
  reportsPrevious: number;
  newUsers: number;
  newUsersPrevious: number;
  confirmations: number;
  confirmationsPrevious: number;
  openSignals: number;
}

export interface PlatformDashboard {
  period: DashboardPeriod;
  activity: ActivityBucket[];
  totals: PlatformTotals;
  byCity: { cityId: string; cityName: string; signals: number }[];
  byCategory: { categoryId: string; signals: number }[];
  fastestGrowing: { signalId: string; title: string; categoryId: string; gained: number }[];
  moderation: {
    queueByReason: { reason: ScreeningReason; count: number }[];
    decisions: number;
    autoPublished: number;
    autoPublishedShare: number;
    openFlags: number;
    medianDecisionMinutes: number | null;
    onProbation: number;
  };
  community: { resolvedVotes: number; resolvedSignals: number };
  system: { lastBackupAt: string | null };
}

/** A user account as administrators see it. */
export interface PlatformUser {
  id: string;
  userName: string;
  name: string | null;
  surname: string | null;
  email: string;
  emailConfirmed: boolean;
  isActive: boolean;
  roles: string[];
  /** Every report the user has, drafts included. */
  reportCount: number;
  creationTime: string;
}

/** One of a user's reports: as its owner sees it, and the signal it is in. */
export interface PlatformUserReport extends MyReport {
  signalId: string | null;
}
