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
  organizations: { actionsRecorded: number; medianHoursToFirstAction: number | null };
  system: { lastBackupAt: string | null };
}
