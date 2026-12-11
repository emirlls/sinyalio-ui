import { useTranslation } from 'react-i18next';
import { moderationReasonKey } from '@/features/reports/model/moderationReasons';
import { enumName } from '@/shared/lib/enums';
import { formatDateTime } from '@/shared/lib/datetime';
import { Badge, type BadgeTone } from '@/shared/ui/Badge';
import { ScreeningReasonChips } from './ScreeningReasonChips';
import { ModerationCaseStatus, ModerationDecision, type ModerationCase } from '../types';

const decisionTone: Record<ModerationDecision, BadgeTone> = {
  [ModerationDecision.Approved]: 'success',
  [ModerationDecision.Rejected]: 'danger',
  [ModerationDecision.ChangesRequested]: 'warning',
  [ModerationDecision.AutoPublished]: 'success',
};

/** Every submission of the report and its outcome, newest first. */
export function CaseHistory({ cases }: { cases: ModerationCase[] }) {
  const { t } = useTranslation();
  return (
    <ol className="space-y-4">
      {cases.map((item) => (
        <li key={item.id} className="border-l-2 border-border pl-4 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <CaseBadge item={item} />
            <span className="text-muted">
              {t('moderation.submission', { time: formatDateTime(item.creationTime) })}
            </span>
          </div>
          {item.reason !== null && (
            <p className="mt-1">
              {t('moderation.reason')}: {t(`reports.reasons.${moderationReasonKey(item.reason)}`)}
            </p>
          )}
          {item.note && <p className="mt-1 whitespace-pre-line text-muted">“{item.note}”</p>}
          {item.reasons !== 0 && (
            <div className="mt-1.5">
              <ScreeningReasonChips reasons={item.reasons} flagCount={item.flagCount} />
            </div>
          )}
          {item.status === ModerationCaseStatus.Resolved && (
            <p className="mt-1 text-xs text-muted">
              {item.decision === ModerationDecision.AutoPublished
                ? t('moderation.decidedAutomatically', { time: formatDateTime(item.resolvedAt) })
                : t('moderation.decided', {
                    user: item.resolvedByUserName ?? '—',
                    time: formatDateTime(item.resolvedAt),
                  })}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

function CaseBadge({ item }: { item: ModerationCase }) {
  const { t } = useTranslation();
  if (item.status === ModerationCaseStatus.Open) return <Badge tone="info">{t('moderation.caseOpen')}</Badge>;
  if (item.status === ModerationCaseStatus.Cancelled || item.decision === null)
    return <Badge>{t('moderation.caseCancelled')}</Badge>;
  return (
    <Badge tone={decisionTone[item.decision]}>
      {t(`moderation.decision.${enumName(ModerationDecision, item.decision)}`)}
    </Badge>
  );
}
