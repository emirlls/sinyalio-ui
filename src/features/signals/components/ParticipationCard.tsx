import { Bell, BellOff } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Can } from '@/features/auth/components/Can';
import { getErrorMessage } from '@/shared/api/errors';
import { SignalPermissions } from '@/shared/domain/permissions';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Textarea } from '@/shared/ui/Form';
import { PageLoader } from '@/shared/ui/Spinner';
import { answersFor } from '../model/confirmation';
import { useConfirmSignal, useFollowSignal, useMyParticipation, useRemoveConfirmation } from '../queries';
import { CONFIRMATION_COMMENT_MAX_LENGTH, type ConfirmationType, type MySignalParticipation } from '../types';

const onError = (error: unknown) => toast.error(getErrorMessage(error));

/** Spec §5.3: the signed-in person's own answer to a signal, and whether they follow it. */
export function ParticipationCard({ signalId }: { signalId: string }) {
  const { t } = useTranslation();
  const mine = useMyParticipation(signalId, true);

  return (
    <Card>
      <CardHeader title={t('signals.participation.title')} description={t('signals.participation.text')} />
      <CardContent className="space-y-5">
        {mine.isPending ? (
          <PageLoader />
        ) : mine.isError ? (
          <p className="text-sm text-danger">{getErrorMessage(mine.error)}</p>
        ) : (
          <>
            <Can permission={SignalPermissions.Participate}>
              <ConfirmationForm signalId={signalId} mine={mine.data} />
            </Can>
            <FollowButton signalId={signalId} following={mine.data.following} />
          </>
        )}
      </CardContent>
    </Card>
  );
}

function ConfirmationForm({ signalId, mine }: { signalId: string; mine: MySignalParticipation }) {
  const { t } = useTranslation();
  const [choice, setChoice] = useState<ConfirmationType | null>(mine.confirmation);
  const [comment, setComment] = useState('');
  const confirm = useConfirmSignal(signalId);
  const remove = useRemoveConfirmation(signalId);
  const busy = confirm.isPending || remove.isPending;
  const options = answersFor(mine.isReporter);

  const send = () => {
    if (choice === null) return;
    confirm.mutate(
      { type: choice, comment: comment.trim() || null, observedAt: null },
      { onSuccess: () => toast.success(t('signals.participation.saved')), onError },
    );
  };

  return (
    <div className="space-y-4">
      {mine.isReporter && <p className="text-sm text-muted">{t('signals.participation.reporterNote')}</p>}
      <div
        role="radiogroup"
        aria-label={t('signals.participation.title')}
        className={cn('grid gap-2', options.length > 1 && 'grid-cols-2')}
      >
        {options.map((option) => {
          const selected = choice === option.type;
          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setChoice(option.type)}
              className={cn(
                'rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition',
                selected
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border bg-surface text-muted hover:border-border-strong hover:text-foreground',
              )}
            >
              {t(`signals.participation.answers.${option.key}`)}
            </button>
          );
        })}
      </div>
      <Field label={t('signals.participation.comment')} hint={t('signals.participation.commentHint')}>
        <Textarea
          rows={2}
          value={comment}
          maxLength={CONFIRMATION_COMMENT_MAX_LENGTH}
          onChange={(event) => setComment(event.target.value)}
        />
      </Field>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={send} disabled={choice === null || busy}>
          {mine.confirmation === null ? t('signals.participation.send') : t('signals.participation.update')}
        </Button>
        {mine.confirmation !== null && (
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() =>
              remove.mutate(undefined, {
                onSuccess: () => {
                  setChoice(null);
                  toast.success(t('signals.participation.removed'));
                },
                onError,
              })
            }
          >
            {t('signals.participation.remove')}
          </Button>
        )}
      </div>
    </div>
  );
}

function FollowButton({ signalId, following }: { signalId: string; following: boolean }) {
  const { t } = useTranslation();
  const follow = useFollowSignal(signalId);
  return (
    <div className="border-t border-border pt-4">
      <Button
        variant="secondary"
        className="w-full"
        disabled={follow.isPending}
        aria-pressed={following}
        onClick={() => follow.mutate(!following, { onError })}
      >
        {following ? <BellOff /> : <Bell />}
        {following ? t('signals.participation.unfollow') : t('signals.participation.follow')}
      </Button>
      <p className="mt-2 text-xs text-muted">{t('signals.participation.followHint')}</p>
    </div>
  );
}
