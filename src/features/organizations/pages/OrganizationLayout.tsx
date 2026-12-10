import { Building2, LayoutDashboard, ListChecks, MapPinned, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet } from 'react-router';
import { useOrganizationPermissions } from '@/features/auth/queries';
import { organizationPaths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Select } from '@/shared/ui/Form';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader } from '@/shared/ui/States';
import { kindKey, roleKey } from '../model/labels';
import type { OrganizationContext } from '../organizationContext';
import { useActiveOrganization } from '../queries';

/** Product spec §11.4: the organization panel, inside the organization the person chose. */
export default function OrganizationLayout() {
  const { t } = useTranslation();
  const { organizations, active, select } = useActiveOrganization();
  const permissions = useOrganizationPermissions(active?.id ?? null);

  if (organizations.isPending) return <PageLoader />;
  if (organizations.isError)
    return <ErrorState error={organizations.error} onRetry={() => organizations.refetch()} />;
  if (!active) {
    return (
      <EmptyState
        icon={<Building2 />}
        title={t('organization.noneTitle')}
        description={t('organization.noneText')}
      />
    );
  }

  const tabs = [
    {
      to: organizationPaths.dashboard,
      label: t('organization.tabs.dashboard'),
      icon: <LayoutDashboard />,
      end: true,
    },
    { to: organizationPaths.signals, label: t('organization.tabs.signals'), icon: <ListChecks /> },
    { to: organizationPaths.areas, label: t('organization.tabs.areas'), icon: <MapPinned /> },
    { to: organizationPaths.members, label: t('organization.tabs.members'), icon: <Users /> },
  ];
  const context: OrganizationContext = { organization: active, permissions };

  return (
    <>
      <PageHeader
        icon={<Building2 />}
        title={active.name}
        eyebrow={
          <span className="flex flex-wrap items-center gap-2">
            {t(`organization.kind.${kindKey(active.kind)}`)}
            <Badge tone="primary">{t(`organization.role.${roleKey(active.role)}`)}</Badge>
          </span>
        }
        description={t('organization.text')}
        actions={
          organizations.data.length > 1 && (
            <Select
              aria-label={t('organization.switch')}
              value={active.id}
              onChange={(event) => select(event.target.value)}
              className="min-w-56"
            >
              {organizations.data.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </Select>
          )
        }
      />
      <nav
        aria-label={t('organization.tabsLabel')}
        className="-mt-2 mb-6 flex gap-1 overflow-x-auto border-b border-border"
      >
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              cn(
                '-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition [&_svg]:size-4',
                isActive
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted hover:text-foreground',
              )
            }
          >
            {tab.icon}
            {tab.label}
          </NavLink>
        ))}
      </nav>
      {/* Keyed by organization: switching starts every page afresh, with no state carried across. */}
      <div key={active.id}>
        <Outlet context={context} />
      </div>
    </>
  );
}
