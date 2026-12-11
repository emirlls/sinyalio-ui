import { Flag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import { screeningReasons } from '../model/screeningReasons';

/** Why a report reached a moderator: what screening found, or how many people flagged it. */
export function ScreeningReasonChips({ reasons, flagCount = 0 }: { reasons: number; flagCount?: number }) {
  const { t } = useTranslation();
  const list = screeningReasons(reasons);
  if (list.length === 0) return null;
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {list.map((reason) =>
        reason === 'flagged' ? (
          <Badge key={reason} tone="warning">
            <Flag /> {t('moderation.screening.flagged', { count: Math.max(flagCount, 1) })}
          </Badge>
        ) : (
          <Badge key={reason} tone={reason === 'probation' ? 'info' : 'danger'}>
            {t(`moderation.screening.${reason}`)}
          </Badge>
        ),
      )}
    </span>
  );
}
