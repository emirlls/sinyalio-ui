import { useTranslation } from 'react-i18next';
import { moderationReasonKey } from '../model/moderationReasons';
import { ModerationStatus, type MyReport } from '../types';

/** Tells the owner why a moderator rejected the report or sent it back, in the moderator's words. */
export function ModerationNotice({ report }: { report: MyReport }) {
  const { t } = useTranslation();
  const rejected = report.moderationStatus === ModerationStatus.Rejected;
  if (!rejected && report.moderationStatus !== ModerationStatus.ChangesRequested) return null;

  return (
    <div
      className={
        rejected
          ? 'mb-6 rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger'
          : 'mb-6 rounded-xl border border-warning/25 bg-warning-soft px-4 py-3 text-sm text-warning'
      }
    >
      <p className="font-medium">
        {rejected ? t('reports.rejectedNotice') : t('reports.changesRequestedNotice')}
        {report.moderationReason !== null &&
          ` ${t('moderation.reason')}: ${t(`reports.reasons.${moderationReasonKey(report.moderationReason)}`)}.`}
      </p>
      {report.moderationNote && (
        <p className="mt-2 whitespace-pre-line">
          <span className="font-medium">{t('reports.moderatorMessage')}:</span> {report.moderationNote}
        </p>
      )}
    </div>
  );
}
