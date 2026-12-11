import { Bell, Compass, MessageSquareCheck } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { SignalList } from '@/features/signals/components/SignalList';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { ButtonLink } from '@/shared/ui/Button';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader } from '@/shared/ui/States';
import { useConfirmedSignals, useFollowedSignals } from '../queries';

type Tab = 'following' | 'confirmed';

/** Product spec §11.2 "Takip ettiğim sinyaller", with the signals the person answered beside them. */
export default function FollowingPage() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('tab') === 'confirmed' ? 'confirmed' : 'following';
  useDocumentTitle(t('me.following.title'));

  return (
    <>
      <PageHeader
        icon={<Bell />}
        title={t('me.following.title')}
        description={tab === 'confirmed' ? t('me.confirmed.text') : t('me.following.text')}
      />
      <Segmented<Tab>
        className="mb-4"
        value={tab}
        onChange={(next) => setParams(next === 'confirmed' ? { tab: next } : {}, { replace: true })}
        options={[
          { value: 'following', label: t('me.following.tab') },
          { value: 'confirmed', label: t('me.confirmed.tab') },
        ]}
      />
      {tab === 'confirmed' ? <ConfirmedSignals key="confirmed" /> : <FollowedSignals key="following" />}
    </>
  );
}

function FollowedSignals() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  return (
    <SignalPage
      query={useFollowedSignals(page)}
      page={page}
      onPageChange={setPage}
      empty={
        <EmptyState
          icon={<Bell />}
          title={t('me.following.emptyTitle')}
          description={t('me.following.emptyText')}
          action={<ExploreLink />}
        />
      }
    />
  );
}

function ConfirmedSignals() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  return (
    <SignalPage
      query={useConfirmedSignals(page)}
      page={page}
      onPageChange={setPage}
      empty={
        <EmptyState
          icon={<MessageSquareCheck />}
          title={t('me.confirmed.emptyTitle')}
          description={t('me.confirmed.emptyText')}
          action={<ExploreLink />}
        />
      }
    />
  );
}

function ExploreLink() {
  const { t } = useTranslation();
  return (
    <ButtonLink to={paths.explore} variant="secondary">
      <Compass /> {t('nav.explore')}
    </ButtonLink>
  );
}

function SignalPage({
  query,
  page,
  onPageChange,
  empty,
}: {
  query: ReturnType<typeof useFollowedSignals>;
  page: number;
  onPageChange: (page: number) => void;
  empty: ReactNode;
}) {
  if (query.isPending) return <PageLoader />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  if (query.data.items.length === 0) return empty;
  return (
    <>
      <SignalList signals={query.data.items} />
      <Pagination
        page={page}
        pageSize={DEFAULT_PAGE_SIZE}
        totalCount={query.data.totalCount}
        onPageChange={onPageChange}
      />
    </>
  );
}
