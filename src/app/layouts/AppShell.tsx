import { CityOnboardingDialog } from '@/features/areas/components/CityOnboardingDialog';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ChevronsUpDown, LogOut, Menu as MenuIcon, Settings, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import {
  useConfigurationFollowsToken,
  useCurrentUser,
  useCurrentUserName,
  useIsAuthenticated,
  useLogout,
} from '@/features/auth/queries';
import { useLiveUpdates } from '@/app/live/useLiveUpdates';
import { NotificationBell } from '@/features/notifications/components/NotificationBell';
import { useNotificationToast } from '@/features/notifications/useNotificationToast';
import { loginWithReturn, paths } from '@/shared/config/paths';
import { ButtonLink } from '@/shared/ui/Button';
import { cn } from '@/shared/lib/cn';
import { Brand } from '@/shared/ui/Brand';
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@/shared/ui/Menu';
import { LanguageSwitch, ThemeToggle } from '@/shared/ui/Preferences';
import { isNavActive } from './navActive';
import { useNavigation, type NavEntry, type NavSection } from './navigation';

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-[background,color] duration-200 [&_svg]:size-[18px] [&_svg]:transition-transform',
    isActive
      ? 'bg-[linear-gradient(90deg,var(--primary-soft),transparent)] text-foreground [&_svg]:text-primary before:absolute before:inset-y-1.5 before:-left-3 before:w-1 before:animate-scale-in before:rounded-r-full before:bg-accent-gradient'
      : 'text-muted hover:bg-surface-2 hover:text-foreground hover:[&_svg]:translate-x-0.5',
  );

function NavSectionList({ section, onNavigate }: { section: NavSection; onNavigate?: () => void }) {
  const { pathname } = useLocation();
  return (
    <div className="space-y-0.5">
      {section.title && <div className="px-3 pb-1.5 text-xs font-medium text-subtle">{section.title}</div>}
      {section.items.map((item) => {
        const isActive = isNavActive(item, pathname);
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={isActive ? 'page' : undefined}
            className={navItemClass({ isActive })}
            onClick={onNavigate}
          >
            {item.icon} {item.label}
          </Link>
        );
      })}
    </div>
  );
}

function UserMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const name = useCurrentUserName();
  const logout = useLogout();
  const navigate = useNavigate();

  return (
    <Menu>
      <MenuTrigger className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition outline-none hover:bg-surface-2 focus-visible:ring-4 focus-visible:ring-primary-soft">
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary"
        >
          {(name || '?').charAt(0).toLocaleUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{name}</span>
          <span className="block truncate text-xs text-muted">{user?.email}</span>
        </span>
        <ChevronsUpDown className="size-4 text-subtle" />
      </MenuTrigger>
      <MenuContent align="start" className="w-60">
        <MenuLabel>{user?.userName}</MenuLabel>
        <MenuItem
          icon={<Settings />}
          onSelect={() => {
            onNavigate?.();
            navigate(paths.account);
          }}
        >
          {t('nav.account')}
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          icon={<LogOut />}
          tone="danger"
          onSelect={async () => {
            onNavigate?.();
            await logout();
            navigate(paths.login, { replace: true });
          }}
        >
          {t('nav.logout')}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

/** In place of the account menu for guests on the open pages; both come back to the page after signing in. */
function GuestActions({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const location = useLocation();
  const here = location.pathname + location.search;
  return (
    <div className="grid grid-cols-2 gap-2">
      <ButtonLink to={loginWithReturn(here)} variant="secondary" size="sm" onClick={onNavigate}>
        {t('auth.signIn')}
      </ButtonLink>
      <ButtonLink to={loginWithReturn(here, 'register')} size="sm" onClick={onNavigate}>
        {t('auth.createAccount')}
      </ButtonLink>
    </div>
  );
}

function SidebarContent({ sections, onNavigate }: { sections: NavSection[]; onNavigate?: () => void }) {
  const authenticated = useIsAuthenticated();
  return (
    <div className="relative flex h-full flex-col">
      <div
        className="landing-horizon pointer-events-none absolute inset-x-0 top-0 h-48 opacity-70"
        aria-hidden="true"
      />
      <div className="relative flex h-16 items-center px-5">
        <Brand onClick={onNavigate} />
      </div>
      <nav className="scrollbar-thin relative flex-1 space-y-6 overflow-y-auto px-3 py-3">
        {sections.map((section) => (
          <NavSectionList key={section.key} section={section} onNavigate={onNavigate} />
        ))}
      </nav>
      <div className="space-y-2 border-t border-border p-3">
        <div className="flex items-center justify-end px-1">
          {authenticated && <NotificationBell />}
          <LanguageSwitch />
          <ThemeToggle />
        </div>
        {authenticated ? <UserMenu onNavigate={onNavigate} /> : <GuestActions onNavigate={onNavigate} />}
      </div>
    </div>
  );
}

/** Bottom tab bar on phones: thumb-reachable destinations, the active one marked by a pill behind its icon. */
function MobileTabBar({ tabs, onOpenMenu }: { tabs: NavEntry[]; onOpenMenu: () => void }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const tabClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[0.6875rem] font-medium transition-colors',
      isActive ? 'text-primary' : 'text-muted',
    );
  const pill = (active: boolean) =>
    cn(
      'grid h-7 w-12 place-items-center rounded-full transition-[background,transform] duration-300 [&_svg]:size-[18px]',
      active ? 'scale-100 bg-primary-soft' : 'scale-90',
    );

  return (
    <nav
      aria-label={t('nav.mobileTabs')}
      className="glass fixed inset-x-0 bottom-0 z-30 flex border-t border-border px-1 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {tabs.map((tab) => {
        const isActive = isNavActive(tab, pathname);
        return (
          <Link
            key={tab.to}
            to={tab.to}
            aria-current={isActive ? 'page' : undefined}
            className={tabClass({ isActive })}
          >
            <span className={pill(isActive)}>{tab.icon}</span>
            <span className="max-w-full truncate px-1">{tab.label}</span>
          </Link>
        );
      })}
      <button type="button" onClick={onOpenMenu} className={tabClass({ isActive: false })}>
        <span className={pill(false)}>
          <MenuIcon />
        </span>
        {t('nav.more')}
      </button>
    </nav>
  );
}

export function AppShell() {
  const { t } = useTranslation();
  const location = useLocation();
  const sections = useNavigation();
  useConfigurationFollowsToken();
  useLiveUpdates(useNotificationToast());
  const authenticated = useIsAuthenticated();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = () => setDrawerOpen(false);
  // Phones get the marked destinations as tabs; everything else stays one tap away in the drawer.
  const tabs = sections.flatMap((section) => section.items).filter((item) => item.mobile);

  return (
    <div className="min-h-dvh lg:pl-68">
      <aside className="glass fixed inset-y-0 left-0 z-30 hidden w-68 border-r lg:block">
        <SidebarContent sections={sections} />
      </aside>

      <header className="glass sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border px-4 lg:hidden">
        <Brand />
        <div className="flex items-center gap-1">
          {authenticated && <NotificationBell />}
          <ThemeToggle />
          <DialogPrimitive.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
            <DialogPrimitive.Trigger
              className="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-foreground"
              aria-label={t('nav.openMenu')}
            >
              <MenuIcon className="size-5" />
            </DialogPrimitive.Trigger>
            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] data-[state=open]:animate-fade-in" />
              <DialogPrimitive.Content className="fixed inset-y-0 left-0 z-50 w-[min(20rem,88vw)] border-r border-border bg-surface shadow-pop outline-none data-[state=open]:animate-drawer-in">
                <DialogPrimitive.Title className="sr-only">{t('nav.openMenu')}</DialogPrimitive.Title>
                <DialogPrimitive.Description className="sr-only">Sinyalio</DialogPrimitive.Description>
                <DialogPrimitive.Close
                  className="absolute top-4 right-3 z-10 grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2"
                  aria-label={t('common.close')}
                >
                  <X className="size-4" />
                </DialogPrimitive.Close>
                <SidebarContent sections={sections} onNavigate={closeDrawer} />
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:py-10">
        {/* Keyed by path: each page enters once with the shared staggered rise. */}
        <div key={location.pathname} className="route-fade stagger-in">
          <Outlet />
        </div>
      </main>

      <MobileTabBar tabs={tabs} onOpenMenu={() => setDrawerOpen(true)} />
      {authenticated && <CityOnboardingDialog />}
    </div>
  );
}
