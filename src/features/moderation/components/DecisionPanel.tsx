import { zodResolver } from '@hookform/resolvers/zod';
import { Check, CornerUpLeft, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { moderationReasonKey, moderationReasons } from '@/features/reports/model/moderationReasons';
import { MODERATION_NOTE_MAX_LENGTH, ModerationReason } from '@/features/reports/types';
import { paths } from '@/shared/config/paths';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Field, Select, Textarea } from '@/shared/ui/Form';
import { Segmented } from '@/shared/ui/Segmented';
import { useApproveReport, useRejectReport, useRequestEdit } from '../queries';
import type { ModerationReport } from '../types';
import { decisionSchema, type DecisionKind, type DecisionValues } from '../validation';
import { CategoryFields, type CategoryChoice } from './CategoryFields';

type Kind = 'approve' | DecisionKind;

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

function ApproveForm({ report, onDone }: { report: ModerationReport; onDone: () => void }) {
  const { t } = useTranslation();
  const approve = useApproveReport(report.id);
  const [category, setCategory] = useState<CategoryChoice>({
    categoryId: report.categoryId,
    subCategoryId: report.subCategoryId ?? '',
  });
  const [note, setNote] = useState('');
  const changed =
    category.categoryId !== report.categoryId || category.subCategoryId !== (report.subCategoryId ?? '');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    approve.mutate(
      {
        categoryId: changed ? category.categoryId : null,
        subCategoryId: changed ? category.subCategoryId || null : null,
        note: note.trim() || null,
      },
      { onSuccess: onDone },
    );
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      <CategoryFields value={category} onChange={setCategory} />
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
  const mutation = kind === 'reject' ? reject : requestEdit;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DecisionValues>({
    resolver: zodResolver(decisionSchema(t, kind)),
    defaultValues: {
      reason: kind === 'reject' ? ModerationReason.Spam : ModerationReason.InsufficientDetail,
      note: '',
    },
  });

  const submit = async (values: DecisionValues) => {
    if (kind === 'reject') {
      const ok = await confirm({
        title: t('moderation.reject'),
        description: report.title,
        confirmLabel: t('moderation.reject'),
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
        variant={kind === 'reject' ? 'danger' : 'secondary'}
        loading={mutation.isPending}
      >
        {!mutation.isPending && (kind === 'reject' ? <X /> : <CornerUpLeft />)}{' '}
        {kind === 'reject' ? t('moderation.reject') : t('moderation.requestEdit')}
      </Button>
    </form>
  );
}
