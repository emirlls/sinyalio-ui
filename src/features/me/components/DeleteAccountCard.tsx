import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Input } from '@/shared/ui/Form';
import { matchesWord } from '../model/confirmWord';
import { useDeleteAccount } from '../queries';

/**
 * Product spec §13.2: a person can delete their account. It cannot be undone, so it asks for the password and for
 * a typed word, which a stray click cannot supply.
 */
export function DeleteAccountCard() {
  const { t, i18n } = useTranslation();
  const remove = useDeleteAccount();
  const word = t('me.delete.word');

  const schema = useMemo(
    () =>
      z.object({
        password: z.string().min(1, t('validation.required')),
        confirmation: z.string().refine((value) => matchesWord(value, word, i18n.language), {
          message: t('me.delete.typeWord', { word }),
        }),
      }),
    [t, word, i18n.language],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { password: '', confirmation: '' } });

  return (
    <Card className="border-danger/30">
      <CardHeader icon={<Trash2 />} title={t('me.delete.title')} description={t('me.delete.text')} />
      <CardContent>
        <form
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit(({ password }) =>
            remove.mutate(
              { password },
              {
                onSuccess: () => toast.success(t('me.delete.done')),
              },
            ),
          )}
        >
          <Field label={t('me.delete.password')} error={errors.password?.message}>
            <PasswordInput autoComplete="current-password" {...register('password')} />
          </Field>
          <Field label={t('me.delete.typeWord', { word })} error={errors.confirmation?.message}>
            <Input autoComplete="off" {...register('confirmation')} />
          </Field>
          <Button type="submit" variant="danger" disabled={remove.isPending}>
            <Trash2 /> {t('me.delete.submit')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
