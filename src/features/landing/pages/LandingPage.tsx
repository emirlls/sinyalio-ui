import { useTranslation } from 'react-i18next';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Brand } from '@/shared/ui/Brand';
import { ButtonLink } from '@/shared/ui/Button';
import { LanguageSwitch, ThemeToggle } from '@/shared/ui/Preferences';

/** The page signed-out visitors meet at the site root: what Sinyalio is, and the way in. */
export default function LandingPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('landing.title'));

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      <div className="landing-horizon absolute inset-x-0 top-0 -z-10 h-[32rem]" aria-hidden="true" />
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Brand />
        <div className="flex items-center gap-1">
          <LanguageSwitch />
          <ThemeToggle />
          <ButtonLink to={paths.login} variant="ghost" size="sm">
            {t('landing.signIn')}
          </ButtonLink>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 pb-24 text-center sm:px-6">
        <h1 className="animate-rise font-display text-4xl leading-tight font-semibold sm:text-6xl">
          {t('landing.hero.title')}
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted">{t('landing.hero.text')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to={paths.register} size="lg">
            {t('landing.start')}
          </ButtonLink>
          <ButtonLink to={paths.login} variant="secondary" size="lg">
            {t('landing.signIn')}
          </ButtonLink>
          <ButtonLink to={paths.explore} variant="ghost" size="lg">
            {t('landing.explore')}
          </ButtonLink>
        </div>
        <p className="mt-6 text-sm text-subtle">{t('landing.hero.note')}</p>
      </main>
      <footer className="px-4 py-6 text-center text-xs text-subtle">
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="hover:underline"
        >
          {t('landing.osmAttribution')}
        </a>
      </footer>
    </div>
  );
}
