import { Bell, Compass } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SignalList } from '@/features/signals/components/SignalList';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { ButtonLink } from '@/shared/ui/Button';
import { Pagination } from '@/shared/ui/Pagination';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader } from '@/shared/ui/States';
import { useFollowedSignals } from '../queries';

/** Product spec §11.2 "Takip ettiğim sinyaller". */
export default function FollowingPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('me.following.title'));
  const [page, setPage] = useState(1);
  const signals = useFollowedSignals(page);

  return (
    <>
      <PageHeader icon={<Bell />} title={t('me.following.title')} description={t('me.following.text')} />
      {signals.isPending ? (
        <PageLoader />
      ) : signals.isError ? (
        <ErrorState error={signals.error} onRetry={() => signals.refetch()} />
      ) : signals.data.items.length === 0 ? (
        <EmptyState
          icon={<Bell />}
          title={t('me.following.emptyTitle')}
          description={t('me.following.emptyText')}
          action={
            <ButtonLink to={paths.explore} variant="secondary">
              <Compass /> {t('nav.explore')}
            </ButtonLink>
          }
        />
      ) : (
        <>
          <SignalList signals={signals.data.items} />
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={signals.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </>
  );
}
