import {
  Bell,
  Gauge,
  ClipboardList,
  House,
  Map as MapIcon,
  MapPinPlus,
  Settings,
  Shapes,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { NavMatch } from './navActive';
import { useIsAuthenticated, usePermissions } from '@/features/auth/queries';
import { paths } from '@/shared/config/paths';
import {
  CategoryPermissions,
  ModerationPermissions,
  PlatformPermissions,
  ReportPermissions,
  SignalPermissions,
} from '@/shared/domain/permissions';

export interface NavEntry extends NavMatch {
  label: string;
  icon: ReactNode;
  /** Shown as a tab in the phone's bottom bar. */
  mobile?: boolean;
}

export interface NavSection {
  key: string;
  title?: string;
  items: NavEntry[];
}

/**
 * The navigation the signed-in user may see, in display order. The sidebar, the mobile tab bar and the drawer all
 * read this one definition; later features add their entries (filtered by permission) here.
 */
export function useNavigation(): NavSection[] {
  const { t } = useTranslation();
  const { hasAll } = usePermissions();
  const authenticated = useIsAuthenticated();
  const explore: NavEntry = {
    to: paths.explore,
    label: t('nav.explore'),
    icon: <MapIcon />,
    activeFor: /^\/signals\//,
    mobile: true,
  };
  if (!authenticated) return [{ key: 'main', items: [explore] }];

  const main: NavEntry[] = [
    { to: paths.home, label: t('nav.home'), icon: <House />, end: true, mobile: true },
    explore,
  ];
  if (hasAll(ReportPermissions.Manage)) {
    main.push({ to: paths.newReport, label: t('nav.newReport'), icon: <MapPinPlus />, mobile: true });
  }
  if (hasAll(ReportPermissions.Default)) {
    // `end`: /reports/new has its own entry, and only one entry should light up; a report's own pages are "mine".
    main.push({
      to: paths.myReports,
      label: t('nav.myReports'),
      icon: <ClipboardList />,
      end: true,
      activeFor: /^\/reports\/(?!new$)[^/]+/,
      mobile: true,
    });
  }
  if (hasAll(ReportPermissions.Default, SignalPermissions.Default)) {
    main.push({ to: paths.following, label: t('nav.following'), icon: <Bell /> });
  }
  if (hasAll(ModerationPermissions.Default)) {
    main.push({ to: paths.moderation, label: t('nav.moderation'), icon: <ShieldCheck /> });
  }
  if (hasAll(CategoryPermissions.Manage)) {
    main.push({ to: paths.categories, label: t('nav.categories'), icon: <Shapes /> });
  }
  if (hasAll(CategoryPermissions.Default)) {
    main.push({ to: paths.matching, label: t('nav.matching'), icon: <SlidersHorizontal /> });
  }
  if (hasAll(PlatformPermissions.Dashboard)) {
    main.push({ to: paths.platformDashboard, label: t('nav.platformDashboard'), icon: <Gauge />, end: true });
  }
  if (hasAll(PlatformPermissions.Users)) {
    main.push({ to: paths.platformUsers, label: t('nav.platformUsers'), icon: <Users /> });
  }
  return [
    { key: 'main', items: main },
    {
      key: 'account',
      items: [{ to: paths.account, label: t('nav.account'), icon: <Settings />, mobile: true }],
    },
  ];
}
