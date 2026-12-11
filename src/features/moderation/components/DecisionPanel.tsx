import { zodResolver } from '@hookform/resolvers/zod';
import { Check, CornerUpLeft, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { moderationReasonKey, moderationReasons } from '@/features/reports/model/moderationReasons';
import { MODERATION_NOTE_MAX_LENGTH, ModerationReason, ModerationStatus } from '@/features/reports/types';
import { paths } from '@/shared/config/paths';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Field, Select, Textarea } from '@/shared/ui/Form';
import { Segmented } from '@/shared/ui/Segmented';
import {
  useApproveReport,
  useMoveReport,
  useRejectReport,
  useRequestEdit,
  useReviseReport,
  useSignalCandidates,
  useUnpublishReport,
} from '../queries';
import { initialSignalChoice } from '../model/candidate';
import type { ModerationReport } from '../types';
import { decisionSchema, type DecisionKind, type DecisionValues } from '../validation';
import { CategoryFields, type CategoryChoice } from './CategoryFields';
import { SignalChoice } from './SignalChoice';

type Kind = 'approve' | Exclude<DecisionKind, 'unpublish'>;

/** Approve (optionally into another category), reject, or send back to the owner; then back to the queue. */
export function DecisionPanel({ report }: { report: ModerationReport }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [kind, setKind] = useState<Kind>('approve');
  const done = (message: string) => {
    toast.success(message);
    navigate(paths.moderation);
  };

  return (
    <Card>
      <CardHeader title={t('moderation.decide')} />
      <CardContent className="space-y-5">
        <Segmented
          value={kind}
          onChange={setKind}
          ariaLabel={t('moderation.decide')}
          className="flex w-full [&>button]:flex-1"
          options={[
            { value: 'approve', label: t('moderation.approve') },
            { value: 'requestEdit', label: t('moderation.requestEdit') },
            { value: 'reject', label: t('moderation.reject') },
          ]}
        />
        {kind === 'approve' ? (
          <ApproveForm report={report} onDone={() => done(t('moderation.approved'))} />
        ) : (
          <ReasonForm
            key={kind}
            kind={kind}
            report={report}
            onDone={() => done(kind === 'reject' ? t('moderation.rejected') : t('moderation.editRequested'))}
          />
        )}
      </CardContent>
    </Card>
  );
}

/** A published report: move it to another signal, or take it off the public map. */
export function PublishedPanel({ report }: { report: ModerationReport }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [kind, setKind] = useState<'move' | 'unpublish'>('move');
  const [signalId, setSignalId] = useState<string | null>(null);
  const move = useMoveReport(report.id);

  return (
    <Card>
      <CardHeader title={t('moderation.publishedTitle')} />
      <CardContent className="space-y-5">
        <Segmented
          value={kind}
          onChange={setKind}
          ariaLabel={t('moderation.publishedTitle')}
          className="flex w-full [&>button]:flex-1"
          options={[
            { value: 'move', label: t('moderation.move') },
            { value: 'unpublish', label: t('moderation.unpublish') },
          ]}
        />
        {kind === 'move' ? (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              move.mutate(signalId, { onSuccess: () => toast.success(t('moderation.moved')) });
            }}
          >
            <SignalChoice reportId={report.id} value={signalId} onChange={setSignalId} />
            <Button type="submit" variant="secondary" className="w-full" loading={move.isPending}>
              {t('moderation.move')}
            </Button>
          </form>
        ) : (
          <ReasonForm
            kind="unpublish"
            report={report}
            onDone={() => {
              toast.success(t('moderation.unpublished'));
              navigate(paths.moderation);
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}

function ApproveForm({ report, onDone }: { report: ModerationReport; onDone: () => void }) {
  const { t } = useTranslation();
  const approve = useApproveReport(report.id);
  const [category, setCategory] = useState<CategoryChoice>({
    categoryId: report.categoryId,
    subCategoryId: report.subCategoryId ?? '',
  });
  const [note, setNote] = useState('');
  const candidates = useSignalCandidates(report.id);
  // Untouched, the form follows the suggestion once the candidates arrive.
  const [chosenSignalId, setSignalId] = useState<string | null | undefined>(undefined);
  const signalId =
    chosenSignalId === undefined ? initialSignalChoice(candidates.data?.items) : chosenSignalId;
  const recategorized = category.categoryId !== report.categoryId;
  const changed = recategorized || category.subCategoryId !== (report.subCategoryId ?? '');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    approve.mutate(
      {
        categoryId: changed ? category.categoryId : null,
        subCategoryId: changed ? category.subCategoryId || null : null,
        note: note.trim() || null,
        // Candidates are of the reporter's category; a report moved to another one starts its own signal.
        signalId: recategorized ? null : signalId,
      },
      { onSuccess: onDone },
    );
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      <CategoryFields value={category} onChange={setCategory} />
      {!recategorized && <SignalChoice reportId={report.id} value={signalId} onChange={setSignalId} />}
      <Field label={t('moderation.note')} hint={t('moderation.noteHint')} optional>
        <Textarea
          rows={3}
          maxLength={MODERATION_NOTE_MAX_LENGTH}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </Field>
      <Button type="submit" className="w-full" loading={approve.isPending}>
        {!approve.isPending && <Check />} {t('moderation.approve')}
      </Button>
    </form>
  );
}

/** Reject, ask for changes or unpublish: a reason and a note the owner sees. */
function ReasonForm({
  kind,
  report,
  onDone,
}: {
  kind: DecisionKind;
  report: ModerationReport;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const reject = useRejectReport(report.id);
  const requestEdit = useRequestEdit(report.id);
  const unpublish = useUnpublishReport(report.id);
  const mutation = kind === 'reject' ? reject : kind === 'unpublish' ? unpublish : requestEdit;
  const destructive = kind !== 'requestEdit';
  const label = t(`moderation.${kind}`);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DecisionValues>({
    resolver: zodResolver(decisionSchema(t, kind)),
    defaultValues: {
      reason: kind === 'requestEdit' ? ModerationReason.InsufficientDetail : ModerationReason.Spam,
      note: '',
    },
  });

  const submit = async (values: DecisionValues) => {
    if (destructive) {
      const ok = await confirm({
        title: label,
        description: report.title,
        confirmLabel: label,
        tone: 'danger',
      });
      if (!ok) return;
    }
    mutation.mutate({ reason: values.reason, note: values.note.trim() || null }, { onSuccess: onDone });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit(submit)}>
      <Field label={t('moderation.reason')}>
        <Select {...register('reason', { valueAsNumber: true })}>
          {moderationReasons.map((reason) => (
            <option key={reason} value={reason}>
              {t(`reports.reasons.${moderationReasonKey(reason)}`)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t('moderation.note')} hint={t('moderation.noteHint')} error={errors.note?.message}>
        <Textarea rows={4} {...register('note')} />
      </Field>
      <Button
        type="submit"
        className="w-full"
        variant={destructive ? 'danger' : 'secondary'}
        loading={mutation.isPending}
      >
        {!mutation.isPending && (destructive ? <X /> : <CornerUpLeft />)} {label}
      </Button>
    </form>
  );
}

/**
 * Changes an earlier decision: a rejected (or handed back) report is published after all, and a published report
 * people flagged is kept public, which clears the flags.
 */
export function RevisePanel({ report }: { report: ModerationReport }) {
  const { t } = useTranslation();
  const revise = useReviseReport(report.id);
  const [note, setNote] = useState('');
  const keeping = report.moderationStatus === ModerationStatus.Approved;
  const label = keeping ? t('moderation.revise.keep') : t('moderation.revise.publish');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    revise.mutate(
      { publish: true, reason: null, note: note.trim() || null, signalId: null },
      { onSuccess: () => toast.success(keeping ? t('moderation.revise.kept') : t('moderation.approved')) },
    );
  };

  return (
    <Card>
      <CardHeader
        title={t('moderation.revise.title')}
        description={keeping ? t('moderation.revise.keepText') : t('moderation.revise.publishText')}
      />
      <CardContent>
        <form className="space-y-4" onSubmit={submit}>
          <Field label={t('moderation.note')} hint={t('moderation.noteHint')} optional>
            <Textarea
              rows={3}
              maxLength={MODERATION_NOTE_MAX_LENGTH}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>
          <Button type="submit" className="w-full" loading={revise.isPending}>
            {!revise.isPending && <Check />} {label}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
