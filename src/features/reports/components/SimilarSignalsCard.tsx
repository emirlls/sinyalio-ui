import { Check, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Can } from '@/features/auth/components/Can';
import { SignalStatusBadge } from '@/features/signals/components/SignalStatusBadge';
import { useConfirmSignal } from '@/features/signals/queries';
import { ConfirmationType } from '@/features/signals/types';
import { getErrorMessage } from '@/shared/api/errors';
import { signalPath } from '@/shared/config/paths';
import { SignalPermissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useSimilarSignals } from '../queries';
import type { SimilarSignal } from '../types';

/**
 * Spec §5.2 step 8: before sending, the person sees signals that look like theirs and can simply say "me too";
 * nothing is linked for them.
 */
export function SimilarSignalsCard({ reportId }: { reportId: string }) {
  const { t } = useTranslation();
  const similar = useSimilarSignals(reportId, true);
  if (!similar.data?.length) return null;

  return (
    <Card>
      <CardHeader title={t('reports.similar.title')} description={t('reports.similar.text')} />
      <CardContent>
        <ul className="space-y-3">
          {similar.data.map((signal) => (
            <SimilarSignalRow key={signal.id} signal={signal} />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function SimilarSignalRow({ signal }: { signal: SimilarSignal }) {
  const { t } = useTranslation();
  const confirm = useConfirmSignal(signal.id);

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link to={signalPath(signal.id)} className="font-medium break-words hover:text-primary">
            {signal.title}
          </Link>
          <SignalStatusBadge status={signal.status} />
        </div>
        <p className="text-xs text-muted">
          {t('reports.similar.distance', { meters: signal.distanceMeters })} · {signal.areaPath} ·{' '}
          {t('signals.contributorCount', { count: signal.contributorCount })}
        </p>
      </div>
      <div className="flex items-center gap-1">
        <Can permission={SignalPermissions.Participate}>
          <Button
            size="sm"
            variant={confirm.isSuccess ? 'secondary' : 'primary'}
            disabled={confirm.isPending || confirm.isSuccess}
            onClick={() =>
              confirm.mutate(
                { type: ConfirmationType.Experiencing, comment: null, observedAt: null },
                {
                  onSuccess: () => toast.success(t('reports.similar.joined')),
                  onError: (error) => toast.error(getErrorMessage(error)),
                },
              )
            }
          >
            {confirm.isSuccess && <Check />}
            {t('signals.participation.answers.experiencing')}
          </Button>
        </Can>
        <Link
          to={signalPath(signal.id)}
          target="_blank"
          rel="noopener"
          className="grid size-8 place-items-center text-muted hover:text-primary"
          aria-label={t('moderation.viewSignal')}
        >
          <ExternalLink className="size-4" />
        </Link>
      </div>
    </li>
  );
}
