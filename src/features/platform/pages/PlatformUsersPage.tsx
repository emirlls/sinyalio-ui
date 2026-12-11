import { Users } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { platformUserPath } from '@/shared/config/paths';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { Badge } from '@/shared/ui/Badge';
import { ListCard, ListRowLink } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { SearchField } from '@/shared/ui/SearchField';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader } from '@/shared/ui/States';
import { RoleBadges } from '../components/RoleBadges';
import { displayName } from '../model/displayName';
import { usePlatformUsers } from '../queries';

/** Administrators only: every user account, searchable, with how much each one reported. */
export default function PlatformUsersPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('platformUsers.title'));
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const filter = useDebouncedValue(search.trim());
  const users = usePlatformUsers(page, filter);

  return (
    <>
      <PageHeader icon={<Users />} title={t('platformUsers.title')} description={t('platformUsers.text')} />
      <SearchField
        value={search}
        onChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        placeholder={t('platformUsers.search')}
        className="mb-4 max-w-md"
      />
      {users.isPending ? (
        <PageLoader />
      ) : users.isError ? (
        <ErrorState error={users.error} onRetry={() => users.refetch()} />
      ) : users.data.items.length === 0 ? (
        <EmptyState icon={<Users />} title={t('platformUsers.empty')} />
      ) : (
        <>
          <ListCard>
            {users.data.items.map((user) => (
              <ListRowLink key={user.id} to={platformUserPath(user.id)}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium break-words">{displayName(user)}</span>
                  <RoleBadges roles={user.roles} />
                  {!user.isActive && <Badge tone="danger">{t('platformUsers.inactive')}</Badge>}
                  {!user.emailConfirmed && <Badge tone="warning">{t('platformUsers.unconfirmed')}</Badge>}
                </div>
                <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted">
                  <span className="break-all">{user.email}</span>
                  <span>{t('platformUsers.reportCount', { count: user.reportCount })}</span>
                  <span>{t('platformUsers.joined', { date: formatDate(user.creationTime) })}</span>
                </p>
              </ListRowLink>
            ))}
          </ListCard>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={users.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </>
  );
}
