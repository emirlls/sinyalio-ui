import { Images, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCities } from '@/features/areas/queries';
import { useCategories } from '@/features/categories/queries';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { moderationReportPath } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatRelative } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Select } from '@/shared/ui/Form';
import { ListCard, ListRowLink } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader } from '@/shared/ui/States';
import { ScreeningReasonChips } from '../components/ScreeningReasonChips';
import { useModerationQueue, type QueueFilter } from '../queries';
import { shortAreaPath } from '@/features/areas/model/shortAreaPath';
import { ModerationDecision, ModerationQueueView } from '../types';

const viewKey = (view: ModerationQueueView) =>
  view === ModerationQueueView.NeedsReview
    ? 'needsReview'
    : view === ModerationQueueView.RecentlyPublished
      ? 'recentlyPublished'
      : 'decided';

export default function ModerationQueuePage() {
  const { t } = useTranslation();
  useDocumentTitle(t('moderation.title'));
  const cities = useCities();
  const categories = useCategories();
  const [filter, setFilter] = useState<QueueFilter>({
    view: ModerationQueueView.NeedsReview,
    cityId: null,
    categoryId: null,
  });
  const [page, setPage] = useState(1);
  const queue = useModerationQueue(page, filter);
  const change = (next: Partial<QueueFilter>) => {
    setFilter({ ...filter, ...next });
    setPage(1);
  };
  const categoryName = (id: string) => categories.data?.find((c) => c.id === id)?.displayName;

  return (
    <>
      <PageHeader title={t('moderation.title')} description={t('moderation.queueText')} />
      <Segmented
        value={filter.view}
        onChange={(view) => change({ view })}
        ariaLabel={t('moderation.title')}
        className="mb-4 flex w-full overflow-x-auto sm:inline-flex sm:w-auto [&>button]:flex-1"
        options={[
          { value: ModerationQueueView.NeedsReview, label: t('moderation.views.needsReview') },
          { value: ModerationQueueView.RecentlyPublished, label: t('moderation.views.recentlyPublished') },
          { value: ModerationQueueView.Decided, label: t('moderation.views.decided') },
        ]}
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:max-w-xl">
        <Select
          aria-label={t('moderation.allCities')}
          value={filter.cityId ?? ''}
          onChange={(event) => change({ cityId: event.target.value || null })}
        >
          <option value="">{t('moderation.allCities')}</option>
          {cities.data?.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('moderation.allCategories')}
          value={filter.categoryId ?? ''}
          onChange={(event) => change({ categoryId: event.target.value || null })}
        >
          <option value="">{t('moderation.allCategories')}</option>
          {categories.data?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.displayName}
            </option>
          ))}
        </Select>
      </div>
      {queue.isPending ? (
        <PageLoader />
      ) : queue.isError ? (
        <ErrorState error={queue.error} onRetry={() => queue.refetch()} />
      ) : queue.data.items.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck />}
          title={t(`moderation.views.empty.${viewKey(filter.view)}`)}
          description={
            filter.view === ModerationQueueView.NeedsReview ? t('moderation.emptyText') : undefined
          }
        />
      ) : (
        <>
          <ListCard>
            {queue.data.items.map((item) => (
              <ListRowLink key={item.id} to={moderationReportPath(item.id)}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium break-words">{item.title}</span>
                  <span className="text-sm text-muted">{categoryName(item.categoryId)}</span>
                  <ScreeningReasonChips reasons={item.reasons} flagCount={item.flagCount} />
                  {item.decision !== null && filter.view === ModerationQueueView.Decided && (
                    <Badge tone={item.decision === ModerationDecision.Rejected ? 'danger' : 'success'}>
                      {t(`moderation.decision.${enumName(ModerationDecision, item.decision)}`)}
                    </Badge>
                  )}
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted">
                  <span className="truncate" title={item.areaPath}>
                    {shortAreaPath(item.areaPath)}
                  </span>
                  <span>
                    ·{' '}
                    {item.resolvedAt && filter.view !== ModerationQueueView.NeedsReview
                      ? t('moderation.decidedAgo', { time: formatRelative(item.resolvedAt) })
                      : t('moderation.submittedAgo', { time: formatRelative(item.submittedAt) })}
                  </span>
                  {item.attachmentCount > 0 && (
                    <span className="inline-flex items-center gap-1">
                      · <Images className="size-3.5" />{' '}
                      {t('moderation.photos', { count: item.attachmentCount })}
                    </span>
                  )}
                </p>
              </ListRowLink>
            ))}
          </ListCard>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={queue.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </>
  );
}
