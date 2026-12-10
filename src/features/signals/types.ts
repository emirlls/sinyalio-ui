/** Sinyalio.Enums.SignalStatus: what the community observes. */
export const SignalStatus = {
  Emerging: 0,
  Active: 1,
  Stabilizing: 2,
  Resolved: 3,
  Monitoring: 4,
  Archived: 5,
} as const;
export type SignalStatus = (typeof SignalStatus)[keyof typeof SignalStatus];

/** Sinyalio.Enums.InstitutionStatus: what the responsible institution says it does. */
export const InstitutionStatus = { None: 0, Acknowledged: 1, InProgress: 2, Resolved: 3 } as const;
export type InstitutionStatus = (typeof InstitutionStatus)[keyof typeof InstitutionStatus];

/** A signal on the map or in a list; its point is a generalized centre. */
export interface SignalSummary {
  id: string;
  title: string;
  categoryId: string;
  latitude: number;
  longitude: number;
  areaPath: string;
  status: SignalStatus;
  institutionStatus: InstitutionStatus;
  reportCount: number;
  contributorCount: number;
  firstObservedAt: string;
  lastObservedAt: string;
}

export interface Signal extends SignalSummary {
  summary: string | null;
  lastCalculatedAt: string | null;
}

/** A public report under its signal: no owner, place or photos. */
export interface PublicSignalReport {
  id: string;
  title: string;
  description: string;
  observedAt: string;
  areaPath: string;
}

export interface BoundsQuery {
  minLatitude: number;
  minLongitude: number;
  maxLatitude: number;
  maxLongitude: number;
}

/** SignalOptions.MaxMapResults: the most signals one map request returns. */
export const MAX_MAP_RESULTS = 500;
