import { zodResolver } from '@hookform/resolvers/zod';
import { Landmark } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { InstitutionStatusBadge } from '@/features/signals/components/InstitutionStatusBadge';
import {
  institutionStatusView,
  recordableInstitutionStatuses,
} from '@/features/signals/model/institutionStatus';
import { InstitutionStatus, type SignalSummary } from '@/features/signals/types';
import { formatDateTime } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Select, Textarea } from '@/shared/ui/Form';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState } from '@/shared/ui/States';
import { useInstitutionActions, useRecordAction } from '../queries';

/** Server limits (OrganizationConstants). */
const SUMMARY_MIN = 10;
const SUMMARY_MAX = 1000;
const NOTE_MAX = 2000;

interface SignalActionsDialogProps {
  tenantId: string;
  signal: SignalSummary;
  canRecord: boolean;
  onClose: () => void;
}

/**
 * What the organization records it is doing about a signal: the public summary appears on the signal for everyone,
 * the internal note stays inside the organization.
 */
export function SignalActionsDialog({ tenantId, signal, canRecord, onClose }: SignalActionsDialogProps) {
  const { t } = useTranslation();
  const actions = useInstitutionActions(tenantId, signal.id);
  const record = useRecordAction(tenantId, signal.id);

  const schema = useMemo(
    () =>
      z.object({
        status: z.string(),
        publicSummary: z
          .string()
          .trim()
          .min(SUMMARY_MIN, t('validation.minLength', { count: SUMMARY_MIN }))
          .max(SUMMARY_MAX, t('validation.maxLength', { count: SUMMARY_MAX })),
        internalNote: z
          .string()
          .trim()
          .max(NOTE_MAX, t('validation.maxLength', { count: NOTE_MAX })),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: String(
        signal.institutionStatus === InstitutionStatus.None
          ? InstitutionStatus.Acknowledged
          : signal.institutionStatus,
      ),
      publicSummary: '',
      internalNote: '',
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        size="lg"
        title={signal.title}
        description={t('organization.actions.text')}
        closeLabel={t('common.close')}
      >
        <div className="space-y-6">
          {canRecord && (
            <form
              noValidate
              className="space-y-4"
              onSubmit={handleSubmit(({ status, publicSummary, internalNote }) =>
                record.mutate(
                  {
                    status: Number(status) as InstitutionStatus,
                    publicSummary,
                    internalNote: internalNote || undefined,
                  },
                  {
                    onSuccess: () => {
                      toast.success(t('organization.actions.recorded'));
                      reset({ status, publicSummary: '', internalNote: '' });
                    },
                  },
                ),
              )}
            >
              <Field label={t('organization.actions.status')} error={errors.status?.message}>
                <Select {...register('status')}>
                  {recordableInstitutionStatuses.map((status) => (
                    <option key={status} value={status}>
                      {t(`signals.institution.${institutionStatusView(status).key}`)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label={t('organization.actions.publicSummary')}
                hint={t('organization.actions.publicSummaryHint')}
                error={errors.publicSummary?.message}
              >
                <Textarea rows={3} maxLength={SUMMARY_MAX} {...register('publicSummary')} />
              </Field>
              <Field
                label={t('organization.actions.internalNote')}
                hint={t('organization.actions.internalNoteHint')}
                error={errors.internalNote?.message}
                optional
                optionalLabel={t('common.optional')}
              >
                <Textarea rows={2} maxLength={NOTE_MAX} {...register('internalNote')} />
              </Field>
              <Button type="submit" disabled={record.isPending}>
                <Landmark /> {t('organization.actions.submit')}
              </Button>
            </form>
          )}
          <section aria-label={t('organization.actions.history')} className="space-y-3">
            <h3 className="font-display text-lg font-semibold">{t('organization.actions.history')}</h3>
            {actions.isPending ? (
              <PageLoader />
            ) : actions.isError ? (
              <ErrorState error={actions.error} onRetry={() => actions.refetch()} />
            ) : actions.data.length === 0 ? (
              <p className="text-sm text-muted">{t('organization.actions.none')}</p>
            ) : (
              <ol className="space-y-4">
                {actions.data.map((action) => (
                  <li key={action.id} className="rounded-xl border border-border p-3 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <InstitutionStatusBadge status={action.status} />
                      <span className="text-xs text-subtle">
                        {formatDateTime(action.creationTime)}
                        {action.recordedBy && ` · ${action.recordedBy}`}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-line">{action.publicSummary}</p>
                    {action.internalNote && (
                      <p className="mt-2 rounded-lg bg-surface-2 px-3 py-2 text-muted whitespace-pre-line">
                        <span className="font-medium">{t('organization.actions.internalNote')}:</span>{' '}
                        {action.internalNote}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
