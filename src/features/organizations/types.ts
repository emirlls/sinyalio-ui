import type { InstitutionStatus, SignalStatus } from '@/features/signals/types';

/** Sinyalio.Enums.OrganizationKind */
export const OrganizationKind = {
  Municipality: 1,
  ServiceProvider: 2,
  Research: 3,
  Company: 4,
  Other: 5,
} as const;
export type OrganizationKind = (typeof OrganizationKind)[keyof typeof OrganizationKind];

/** Sinyalio.Enums.OrganizationRole: what a member may do (product spec §4.2). */
export const OrganizationRole = { Owner: 1, Admin: 2, Analyst: 3, Viewer: 4 } as const;
export type OrganizationRole = (typeof OrganizationRole)[keyof typeof OrganizationRole];

/** An organization; its id is its tenant id. */
export interface Organization {
  id: string;
  name: string;
  kind: OrganizationKind;
}

export interface MyOrganization extends Organization {
  role: OrganizationRole;
}

export interface CreateOrganization {
  name: string;
  kind: OrganizationKind;
  ownerEmail: string;
}

export interface OrganizationMember {
  id: string;
  userId: string;
  userName: string;
  fullName: string | null;
  email: string;
  role: OrganizationRole;
}

export interface AddOrganizationMember {
  email: string;
  role: OrganizationRole;
}

export interface OrganizationArea {
  id: string;
  areaId: string;
  displayPath: string;
}

/** A number of signals; suppressed (no number) when too few people stand behind it. */
export interface InsightCell {
  signalCount: number | null;
  suppressed: boolean;
}

export interface OrganizationSummary {
  total: InsightCell;
  open: InsightCell;
  newThisWeek: InsightCell;
  longRunning: InsightCell;
  resolved: InsightCell;
  byCategory: { categoryId: string; signals: InsightCell }[];
  minGroupSize: number;
  hasScope: boolean;
}

export interface OrganizationTrend {
  /** The Monday each column starts on, oldest first. */
  weeks: string[];
  series: { categoryId: string; cells: InsightCell[] }[];
}

export interface OrganizationSignalFilter {
  categoryId?: string;
  status?: SignalStatus;
  from?: string;
  to?: string;
}

export interface OrganizationExportFile {
  fileName: string;
  content: string;
}

/** An action as its own organization sees it, internal note included. */
export interface InstitutionAction {
  id: string;
  signalId: string;
  status: InstitutionStatus;
  publicSummary: string;
  internalNote: string | null;
  recordedBy: string | null;
  creationTime: string;
}

export interface RecordInstitutionAction {
  status: InstitutionStatus;
  publicSummary: string;
  internalNote?: string;
}
