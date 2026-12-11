import { Flag } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Select, Textarea } from '@/shared/ui/Form';
import { useFlagReport } from '../queries';
import { FLAG_NOTE_MAX_LENGTH, FlagReason, type PublicSignalReport } from '../types';

const reasonKeys = {
  [FlagReason.PersonalData]: 'personalData',
  [FlagReason.Abusive]: 'abusive',
  [FlagReason.Misleading]: 'misleading',
  [FlagReason.Other]: 'other',
} as const satisfies Record<FlagReason, string>;

/** Tells a moderator a published report should not be public; one's own or an already flagged report cannot be. */
export function FlagReportButton({ report }: { report: PublicSignalReport }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<FlagReason>(FlagReason.PersonalData);
  const [note, setNote] = useState('');
  const flag = useFlagReport();

  if (report.isMine) return null;
  if (report.flaggedByMe) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-subtle">
        <Flag className="size-3.5" /> {t('signals.flag.done')}
      </span>
    );
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    flag.mutate(
      { reportId: report.id, body: { reason, note: note.trim() || null } },
      {
        onSuccess: () => {
          toast.success(t('signals.flag.sent'));
          setOpen(false);
        },
      },
    );
  };

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)} className="text-muted">
        <Flag /> {t('signals.flag.action')}
      </Button>
      {open && (
        <Dialog open onOpenChange={setOpen}>
          <DialogContent title={t('signals.flag.title')} description={t('signals.flag.text')} size="sm">
            <form className="space-y-4" onSubmit={submit}>
              <Field label={t('signals.flag.reason')}>
                <Select value={reason} onChange={(e) => setReason(Number(e.target.value) as FlagReason)}>
                  {Object.values(FlagReason).map((value) => (
                    <option key={value} value={value}>
                      {t(`signals.flag.reasons.${reasonKeys[value]}`)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t('signals.flag.note')} optional>
                <Textarea
                  rows={3}
                  maxLength={FLAG_NOTE_MAX_LENGTH}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </Field>
              <Button type="submit" variant="danger" className="w-full" loading={flag.isPending}>
                {!flag.isPending && <Flag />} {t('signals.flag.submit')}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
