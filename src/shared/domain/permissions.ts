/**
 * Permission names defined by the API (Sinyalio.Domain.Shared/Permissions, plus the ABP modules'). The granted set
 * comes from /api/abp/application-configuration (auth.grantedPolicies). The API enforces them on every endpoint;
 * the UI uses them to hide what the user cannot do.
 */
export const name = <const G extends string, const T extends string>(group: G, type: T) =>
  `Sinyalio.${group}.${type}` as const;

/** Platform administration through ABP's identity module; granted to the seeded admin only. */
export const IdentityPermissions = {
  Users: 'AbpIdentity.Users',
  Roles: 'AbpIdentity.Roles',
} as const;

/** A signed-in user's own reports (granted to every citizen). */
export const ReportPermissions = {
  Default: name('Reports', 'Default'),
  Manage: name('Reports', 'Manage'),
} as const;

/** Following signals (Default) and confirming them from one's own experience (Participate); citizens get both. */
export const SignalPermissions = {
  Default: name('Signals', 'Default'),
  Participate: name('Signals', 'Participate'),
} as const;

/** The moderation queue and decisions on reports (granted to moderators). */
export const ModerationPermissions = {
  Default: name('Moderation', 'Default'),
  Manage: name('Moderation', 'Manage'),
} as const;

/** The platform dashboard (administrators only). */
export const PlatformPermissions = {
  Dashboard: name('Platform', 'Dashboard'),
} as const;

export const CategoryPermissions = {
  Default: name('Categories', 'Default'),
  Manage: name('Categories', 'Manage'),
} as const;

export const PrivacyPermissions = {
  Default: name('Privacy', 'Default'),
  Delete: name('Privacy', 'Delete'),
} as const;

/** Seeing one's organizations (everyone) and creating organizations (platform administrators). */
export const OrganizationPermissions = {
  Default: name('Organizations', 'Default'),
  Provision: name('Organizations', 'Provision'),
} as const;

/** Granted inside an organization from the member's role (product spec §4.2). */
export const OrganizationMemberPermissions = {
  Default: name('OrganizationMembers', 'Default'),
  Manage: name('OrganizationMembers', 'Manage'),
} as const;

export const OrganizationAreaPermissions = {
  Default: name('OrganizationAreas', 'Default'),
  Manage: name('OrganizationAreas', 'Manage'),
} as const;

export const OrganizationInsightPermissions = {
  Default: name('OrganizationInsights', 'Default'),
  Export: name('OrganizationInsights', 'Export'),
} as const;

export const InstitutionActionPermissions = {
  Default: name('InstitutionActions', 'Default'),
  Manage: name('InstitutionActions', 'Manage'),
} as const;

type ValuesOf<T> = T[keyof T];

export type PermissionName =
  | ValuesOf<typeof IdentityPermissions>
  | ValuesOf<typeof ReportPermissions>
  | ValuesOf<typeof SignalPermissions>
  | ValuesOf<typeof ModerationPermissions>
  | ValuesOf<typeof CategoryPermissions>
  | ValuesOf<typeof PlatformPermissions>
  | ValuesOf<typeof PrivacyPermissions>
  | ValuesOf<typeof OrganizationPermissions>
  | ValuesOf<typeof OrganizationMemberPermissions>
  | ValuesOf<typeof OrganizationAreaPermissions>
  | ValuesOf<typeof OrganizationInsightPermissions>
  | ValuesOf<typeof InstitutionActionPermissions>;
