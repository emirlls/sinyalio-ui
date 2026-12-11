import { Bell, Check, EyeOff, MapPinned, Radio, ShieldCheck, Tags } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Brand } from '@/shared/ui/Brand';
import { ButtonLink } from '@/shared/ui/Button';
import { LanguageSwitch, ThemeToggle } from '@/shared/ui/Preferences';
import { rememberMapMode } from '@/features/signals/model/mapMode';
import { HeatGlance } from '../components/HeatGlance';
import { SignalFormation } from '../components/SignalFormation';

const STEPS = ['report', 'join', 'follow'] as const;

const HEAT_POINTS = ['filter', 'toggle', 'zoom'] as const;

const FEATURES: {
  key: 'map' | 'live' | 'categories' | 'follow' | 'privacy' | 'moderation';
  icon: ReactNode;
}[] = [
  { key: 'map', icon: <MapPinned /> },
  { key: 'live', icon: <Radio /> },
  { key: 'categories', icon: <Tags /> },
  { key: 'follow', icon: <Bell /> },
  { key: 'privacy', icon: <EyeOff /> },
  { key: 'moderation', icon: <ShieldCheck /> },
];

/** The page signed-out visitors meet at the site root: what Sinyalio is, how it works, and the way in. */
export default function LandingPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('landing.title'));

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      <div
        className="landing-horizon absolute inset-x-0 top-0 -z-10 h-[44rem] [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
        aria-hidden="true"
      />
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

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pt-8 pb-20 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:pt-16">
          <div className="max-w-xl">
            <h1 className="animate-rise font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-[3.6rem]">
              {t('landing.hero.title')}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted">{t('landing.hero.text')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to={paths.register} size="lg">
                {t('landing.start')}
              </ButtonLink>
              <ButtonLink to={paths.explore} variant="secondary" size="lg">
                {t('landing.explore')}
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm text-subtle">{t('landing.hero.note')}</p>
          </div>
          <SignalFormation />
        </section>

        <section className="border-y border-border bg-surface-2/60">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t('landing.steps.title')}</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
              {STEPS.map((step, index) => (
                <li key={step} className="relative">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-gradient font-display text-sm font-semibold text-primary-foreground">
                      {index + 1}
                    </span>
                    {index < STEPS.length - 1 && (
                      <span className="hidden h-px flex-1 bg-border-strong md:block" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{t(`landing.steps.${step}.title`)}</h3>
                  <p className="mt-2 max-w-sm leading-relaxed text-muted">
                    {t(`landing.steps.${step}.text`)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <HeatGlance />
            <div className="max-w-lg">
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {t('landing.heat.title')}
              </h2>
              <p className="mt-3 leading-relaxed text-muted">{t('landing.heat.text')}</p>
              <ul className="mt-6 space-y-3">
                {HEAT_POINTS.map((point) => (
                  <li key={point} className="flex gap-3 text-sm leading-relaxed">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{t(`landing.heat.points.${point}`)}</span>
                  </li>
                ))}
              </ul>
              <ButtonLink
                to={paths.explore}
                variant="secondary"
                className="mt-7"
                onClick={() => rememberMapMode('heat')}
              >
                {t('landing.heat.cta')}
              </ButtonLink>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_1fr]">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {t('landing.features.title')}
              </h2>
              <p className="mt-3 leading-relaxed text-muted">{t('landing.features.text')}</p>
            </div>
            <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {FEATURES.map(({ key, icon }) => (
                <li key={key} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary [&_svg]:size-5">
                    {icon}
                  </span>
                  <div>
                    <h3 className="font-semibold">{t(`landing.features.${key}.title`)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {t(`landing.features.${key}.text`)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
          <div className="glass flex flex-col items-start gap-6 rounded-3xl p-8 sm:p-10 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                {t('landing.closing.title')}
              </h2>
              <p className="mt-2 text-muted">{t('landing.closing.text')}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to={paths.register} size="lg">
                {t('landing.start')}
              </ButtonLink>
              <ButtonLink to={paths.login} variant="ghost" size="lg">
                {t('landing.signIn')}
              </ButtonLink>
            </div>
          </div>
        </section>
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
