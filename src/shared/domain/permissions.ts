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

/** The platform dashboard and the user accounts with their reports (administrators only). */
export const PlatformPermissions = {
  Dashboard: name('Platform', 'Dashboard'),
  Users: name('Platform', 'Users'),
} as const;

export const CategoryPermissions = {
  Default: name('Categories', 'Default'),
  Manage: name('Categories', 'Manage'),
} as const;

export const PrivacyPermissions = {
  Default: name('Privacy', 'Default'),
  Delete: name('Privacy', 'Delete'),
} as const;

type ValuesOf<T> = T[keyof T];

export type PermissionName =
  | ValuesOf<typeof IdentityPermissions>
  | ValuesOf<typeof ReportPermissions>
  | ValuesOf<typeof SignalPermissions>
  | ValuesOf<typeof ModerationPermissions>
  | ValuesOf<typeof CategoryPermissions>
  | ValuesOf<typeof PlatformPermissions>
  | ValuesOf<typeof PrivacyPermissions>;
