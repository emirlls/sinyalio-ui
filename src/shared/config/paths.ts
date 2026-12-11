export const paths = {
  home: '/',
  welcome: '/welcome',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  confirmEmail: '/confirm-email',
  account: '/account',
  newReport: '/reports/new',
  myReports: '/reports',
  following: '/following',
  moderation: '/moderation',
  matching: '/matching',
  categories: '/categories',
  explore: '/explore',
  platformDashboard: '/admin',
  platformUsers: '/admin/users',
} as const;

export const reportPath = (id: string) => `/reports/${id}`;
export const editReportPath = (id: string) => `/reports/${id}/edit`;
/** The "signals I took part in" tab of the following page. */
export const confirmedSignalsPath = `${paths.following}?tab=confirmed`;
export const signalPath = (id: string) => `/signals/${id}`;
export const platformUserPath = (id: string) => `/admin/users/${id}`;
export const moderationReportPath = (id: string) => `/moderation/${id}`;

/** Builds /login?returnUrl=… so the user comes back to where they were. */
export const loginWithReturn = (returnUrl: string, page: 'login' | 'register' = 'login') =>
  `${page === 'login' ? paths.login : paths.register}?returnUrl=${encodeURIComponent(returnUrl)}`;

/**
 * Only same-app relative paths are accepted as return targets. Browsers read "/\" like "//" (protocol-relative)
 * and drop tabs/newlines from URLs ("/\t/x" becomes "//x"), so both are rejected after the leading "/".
 */
export const safeReturnUrl = (value: string | null) =>
  value && /^\/(?![/\\])/.test(value) && !/[\t\n\r]/.test(value) ? value : paths.home;
