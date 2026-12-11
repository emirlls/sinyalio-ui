import { zodResolver } from '@hookform/resolvers/zod';
import { PenLine } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/Dialog';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { useUpdateSignalText } from '../queries';
import { SignalTextLimits, type Signal } from '../types';

/** Moderators word a signal better than its first report did: a title and a short summary. */
export function EditSignalTextDialog({ signal }: { signal: Signal }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const update = useUpdateSignalText(signal.id);

  const schema = useMemo(
    () =>
      z.object({
        title: z
          .string()
          .trim()
          .min(SignalTextLimits.titleMin, t('validation.minLength', { count: SignalTextLimits.titleMin }))
          .max(SignalTextLimits.titleMax, t('validation.maxLength', { count: SignalTextLimits.titleMax })),
        summary: z
          .string()
          .trim()
          .max(
            SignalTextLimits.summaryMax,
            t('validation.maxLength', { count: SignalTextLimits.summaryMax }),
          ),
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
    values: { title: signal.title, summary: signal.summary ?? '' },
  });

  const save = handleSubmit(({ title, summary }) =>
    update.mutate(
      { title, summary: summary || null },
      {
        onSuccess: () => {
          toast.success(t('signals.edit.saved'));
          setOpen(false);
        },
      },
    ),
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          <PenLine /> {t('signals.edit.action')}
        </Button>
      </DialogTrigger>
      <DialogContent
        title={t('signals.edit.title')}
        description={t('signals.edit.text')}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="edit-signal-text" loading={update.isPending}>
              {t('common.saveChanges')}
            </Button>
          </>
        }
      >
        <form id="edit-signal-text" noValidate className="space-y-4" onSubmit={save}>
          <Field label={t('signals.edit.titleLabel')} error={errors.title?.message}>
            <Input maxLength={SignalTextLimits.titleMax} {...register('title')} />
          </Field>
          <Field
            label={t('signals.edit.summaryLabel')}
            hint={t('signals.edit.summaryHint')}
            error={errors.summary?.message}
            optional
            optionalLabel={t('common.optional')}
          >
            <Textarea rows={5} maxLength={SignalTextLimits.summaryMax} {...register('summary')} />
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  );
}
