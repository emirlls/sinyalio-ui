import { ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { SignalStatusBadge } from '@/features/signals/components/SignalStatusBadge';
import { signalPath } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Skeleton } from '@/shared/ui/States';
import { candidateReasons } from '../model/candidate';
import { useSignalCandidates } from '../queries';
import type { SignalCandidate } from '../types';

interface SignalChoiceProps {
  reportId: string;
  /** The chosen signal; null starts a new one. */
  value: string | null;
  onChange: (value: string | null) => void;
}

const optionClass = (checked: boolean) =>
  cn(
    'flex cursor-pointer gap-3 rounded-xl border p-3 text-sm transition',
    checked ? 'border-primary bg-primary-soft' : 'border-border hover:border-border-strong',
  );

/** Join a nearby signal of the same category, or start a new one (spec §6.4: a moderator decides the link). */
export function SignalChoice({ reportId, value, onChange }: SignalChoiceProps) {
  const { t } = useTranslation();
  const candidates = useSignalCandidates(reportId);
  const reasonText = (candidate: SignalCandidate) => {
    const { distance, days, textPercent } = candidateReasons(candidate);
    const seen = days === 0 ? t('moderation.seenToday') : t('moderation.seenDaysAgo', { count: days });
    return t('moderation.reasons', { distance, seen, textPercent });
  };

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">{t('moderation.signal')}</legend>
      <label className={optionClass(value === null)}>
        <input
          type="radio"
          name="signal"
          className="mt-1"
          checked={value === null}
          onChange={() => onChange(null)}
        />
        <span>
          <span className="block font-medium">{t('moderation.newSignal')}</span>
          <span className="block text-muted">{t('moderation.newSignalHint')}</span>
        </span>
      </label>
      {candidates.isPending && <Skeleton className="h-16" />}
      {candidates.data?.items.length === 0 && (
        <p className="text-xs text-muted">{t('moderation.noCandidates')}</p>
      )}
      {candidates.data?.items.map((candidate) => (
        <label key={candidate.id} className={optionClass(value === candidate.id)}>
          <input
            type="radio"
            name="signal"
            className="mt-1"
            checked={value === candidate.id}
            onChange={() => onChange(candidate.id)}
          />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-medium break-words">{candidate.title}</span>
              <SignalStatusBadge status={candidate.status} />
              {candidate.isSuggested && <Badge tone="primary">{t('moderation.suggested')}</Badge>}
            </span>
            <span className="block text-muted">
              {reasonText(candidate)} · {t('signals.reportCount', { count: candidate.reportCount })}
            </span>
          </span>
          <Link
            to={signalPath(candidate.id)}
            target="_blank"
            rel="noopener"
            className="self-start text-muted hover:text-primary"
            aria-label={t('moderation.viewSignal')}
          >
            <ExternalLink className="size-4" />
          </Link>
        </label>
      ))}
    </fieldset>
  );
}
