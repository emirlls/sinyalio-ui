import { House, Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { paths } from '@/shared/config/paths';

export interface NavEntry {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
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
  return [
    {
      key: 'main',
      items: [{ to: paths.home, label: t('nav.home'), icon: <House />, end: true, mobile: true }],
    },
    {
      key: 'account',
      items: [{ to: paths.account, label: t('nav.account'), icon: <Settings />, mobile: true }],
    },
  ];
}
