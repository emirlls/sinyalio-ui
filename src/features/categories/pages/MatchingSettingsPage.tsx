import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Can } from '@/features/auth/components/Can';
import { getErrorMessage } from '@/shared/api/errors';
import { CategoryPermissions } from '@/shared/domain/permissions';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { PageHeader, Skeleton } from '@/shared/ui/States';
import {
  type CategoryMatching,
  MATCH_RADIUS_RANGE,
  MATCH_WINDOW_RANGE,
  useCategoryMatching,
  useUpdateCategoryMatching,
} from '../matching';
import { inTreeOrder } from '../model/matchingOrder';

/** Spec §7.1: a street light is matched by its spot, an outage by its district; moderators tune each category. */
export default function MatchingSettingsPage() {
  const { t } = useTranslation();
  const matching = useCategoryMatching();

  return (
    <>
      <PageHeader title={t('matching.title')} description={t('matching.description')} />
      <Card>
        <CardContent className="divide-y divide-border p-0">
          {matching.isPending && <Skeleton className="m-6 h-40" />}
          {inTreeOrder(matching.data ?? []).map((category) => (
            <MatchingRow key={category.id} category={category} />
          ))}
        </CardContent>
      </Card>
    </>
  );
}

const toNumber = (value: string) => (value.trim() === '' ? null : Number(value));

function MatchingRow({ category }: { category: CategoryMatching }) {
  const { t } = useTranslation();
  const update = useUpdateCategoryMatching(category.id);
  const [radius, setRadius] = useState(String(category.radiusMeters));
  const [days, setDays] = useState(String(category.windowDays));
  const changed = radius !== String(category.radiusMeters) || days !== String(category.windowDays);

  const save = (body: { radiusMeters: number | null; windowDays: number | null }) =>
    update.mutate(body, {
      onSuccess: (saved) => {
        setRadius(String(saved.radiusMeters));
        setDays(String(saved.windowDays));
        toast.success(t('matching.saved'));
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });

  return (
    <div className={`flex flex-wrap items-center gap-3 px-6 py-4 ${category.parentId ? 'ps-10' : ''}`}>
      <div className="min-w-40 flex-1">
        <span className="font-medium">{category.displayName}</span>{' '}
        {category.hasOverride ? (
          <Badge tone="primary">{t('matching.custom')}</Badge>
        ) : (
          <Badge tone="outline">{t('matching.default')}</Badge>
        )}
      </div>
      <Can
        permission={CategoryPermissions.Manage}
        fallback={
          <span className="text-sm text-muted">
            {t('matching.summary', { meters: category.radiusMeters, days: category.windowDays })}
          </span>
        }
      >
        <label className="flex items-center gap-2 text-sm">
          <input
            type="number"
            className="h-9 w-24 rounded-lg border border-border bg-surface px-2"
            min={MATCH_RADIUS_RANGE.min}
            max={MATCH_RADIUS_RANGE.max}
            value={radius}
            onChange={(event) => setRadius(event.target.value)}
            aria-label={t('matching.radius', { name: category.displayName })}
          />
          {t('matching.meters')}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="number"
            className="h-9 w-20 rounded-lg border border-border bg-surface px-2"
            min={MATCH_WINDOW_RANGE.min}
            max={MATCH_WINDOW_RANGE.max}
            value={days}
            onChange={(event) => setDays(event.target.value)}
            aria-label={t('matching.window', { name: category.displayName })}
          />
          {t('matching.days')}
        </label>
        <Button
          size="sm"
          disabled={!changed || update.isPending}
          onClick={() => save({ radiusMeters: toNumber(radius), windowDays: toNumber(days) })}
        >
          {t('matching.save')}
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          // Kept in place when there is nothing to reset, so the rows stay aligned.
          className={category.hasOverride ? '' : 'invisible'}
          disabled={!category.hasOverride || update.isPending}
          onClick={() => save({ radiusMeters: null, windowDays: null })}
          aria-label={t('matching.reset')}
          title={t('matching.reset')}
        >
          <RotateCcw />
        </Button>
      </Can>
    </div>
  );
}
