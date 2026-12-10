import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck, UserPlus } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { z } from 'zod';
import { paths, safeReturnUrl } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Field, FormError, Input } from '@/shared/ui/Form';
import { PasswordInput } from '../components/PasswordInput';
import { ResendConfirmationButton } from '../components/ResendConfirmationButton';
import { useRegister } from '../queries';
import { passwordSchema } from '../validation';

export default function RegisterPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('auth.createAccount'));
  const [params] = useSearchParams();
  const registerAccount = useRegister();

  const schema = useMemo(
    () =>
      z
        .object({
          userName: z
            .string()
            .trim()
            .min(3, t('validation.minLength', { count: 3 }))
            .max(64, t('validation.maxLength', { count: 64 })),
          emailAddress: z.email(t('validation.email')),
          password: passwordSchema(t),
          confirmPassword: z.string(),
        })
        .refine((v) => v.password === v.confirmPassword, {
          path: ['confirmPassword'],
          message: t('validation.passwordsMismatch'),
        }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { userName: '', emailAddress: '', password: '', confirmPassword: '' },
  });

  const returnUrl = params.get('returnUrl');
  const loginHref = returnUrl ? `${paths.login}?returnUrl=${encodeURIComponent(returnUrl)}` : paths.login;
  const safeReturn = returnUrl ? safeReturnUrl(returnUrl) : undefined;

  // The API signs in only confirmed addresses, so a new account continues in the mailbox.
  if (registerAccount.isSuccess) {
    const email = registerAccount.variables.emailAddress;
    return (
      <div className="text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary [&_svg]:size-7">
          <MailCheck />
        </div>
        <h1 className="mt-5 font-display text-[2rem] leading-tight font-semibold">
          {t('auth.registeredTitle')}
        </h1>
        <p className="mt-2 text-muted">{t('auth.registeredText', { email })}</p>
        <div className="mt-7 space-y-3">
          <ResendConfirmationButton userNameOrEmail={email} returnUrl={safeReturn} className="w-full" />
          <p className="text-sm text-muted">
            {t('auth.confirmedAlready')}{' '}
            <Link to={loginHref} className="font-semibold text-primary hover:underline">
              {t('auth.goToLogin')}
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-[2.25rem] leading-tight font-semibold">{t('auth.registerTitle')}</h1>
      <p className="mt-1.5 text-muted">{t('auth.registerSubtitle')}</p>

      <form
        className="mt-7 space-y-4"
        noValidate
        onSubmit={handleSubmit(({ userName, emailAddress, password }) =>
          registerAccount.mutate({
            userName,
            emailAddress,
            password,
            returnUrl: safeReturn,
          }),
        )}
      >
        <FormError message={registerAccount.error?.message} />
        <Field label={t('auth.userName')} error={errors.userName?.message}>
          <Input autoComplete="username" autoFocus {...register('userName')} />
        </Field>
        <Field label={t('auth.email')} error={errors.emailAddress?.message}>
          <Input type="email" autoComplete="email" {...register('emailAddress')} />
        </Field>
        <Field label={t('auth.password')} error={errors.password?.message} hint={t('auth.passwordHint')}>
          <PasswordInput autoComplete="new-password" {...register('password')} />
        </Field>
        <Field label={t('auth.confirmPassword')} error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={registerAccount.isPending}>
          {!registerAccount.isPending && <UserPlus />}
          {registerAccount.isPending ? t('auth.creatingAccount') : t('auth.createAccount')}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {t('auth.haveAccount')}{' '}
        <Link to={loginHref} className="font-semibold text-primary hover:underline">
          {t('auth.goToLogin')}
        </Link>
      </p>
    </div>
  );
}
