import { useTranslation } from 'react-i18next';

/** Where the reports land around the signal, in the drawing's 520 × 440 coordinate space. */
const REPORTS = [
  { x: 150, y: 120 },
  { x: 368, y: 104 },
  { x: 418, y: 262 },
  { x: 332, y: 352 },
  { x: 160, y: 330 },
  { x: 96, y: 222 },
  { x: 236, y: 92 },
] as const;

const CENTER = { x: 268, y: 228 };

/**
 * The landing page's one moving picture: separate reports drop onto a street grid one by one, then join into a
 * single signal that keeps pulsing. Without motion (reduced-motion users) the finished state is shown at once.
 */
export const SignalFormation = () => {
  const { t } = useTranslation();

  return (
    <figure
      className="signal-formation relative mx-auto w-full max-w-[34rem]"
      aria-label={t('landing.visual.label')}
    >
      <svg viewBox="0 0 520 440" className="h-auto w-full" role="presentation">
        <defs>
          <linearGradient id="sf-signal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent-from)" />
            <stop offset="100%" stopColor="var(--accent-to)" />
          </linearGradient>
          <radialGradient id="sf-fade" cx="50%" cy="52%" r="55%">
            <stop offset="55%" stopColor="#fff" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="sf-mask">
            <rect width="520" height="440" fill="url(#sf-fade)" />
          </mask>
        </defs>

        <g mask="url(#sf-mask)">
          <g fill="var(--surface-3)" opacity="0.7">
            <rect x="40" y="40" width="150" height="58" rx="6" />
            <rect x="214" y="40" width="96" height="30" rx="6" />
            <rect x="334" y="40" width="150" height="44" rx="6" />
            <rect x="40" y="140" width="90" height="62" rx="6" />
            <rect x="180" y="132" width="60" height="70" rx="6" />
            <rect x="300" y="130" width="76" height="70" rx="6" />
            <rect x="404" y="120" width="80" height="120" rx="6" />
            <rect x="40" y="248" width="96" height="62" rx="6" />
            <rect x="182" y="258" width="58" height="56" rx="6" />
            <rect x="300" y="262" width="86" height="64" rx="6" />
            <rect x="40" y="356" width="120" height="44" rx="6" />
            <rect x="196" y="364" width="110" height="36" rx="6" />
            <rect x="370" y="300" width="114" height="100" rx="6" />
          </g>
          <g stroke="var(--border-strong)" strokeWidth="2" fill="none" strokeLinecap="round">
            <path d="M0 116 C140 108 360 120 520 104" />
            <path d="M0 232 C150 226 380 240 520 228" />
            <path d="M0 340 C170 330 330 346 520 334" />
            <path d="M154 0 C160 150 150 290 168 440" />
            <path d="M276 0 C270 140 282 300 270 440" />
            <path d="M394 0 C392 120 398 300 388 440" />
          </g>
          <path
            d="M0 186 C120 196 210 150 300 168 S460 214 520 196"
            stroke="var(--accent)"
            strokeOpacity="0.35"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
        </g>

        <g stroke="var(--primary)" strokeWidth="1.5" fill="none" opacity="0.45">
          {REPORTS.map((report, index) => (
            <line
              key={index}
              className="sf-link"
              pathLength={1}
              x1={report.x}
              y1={report.y}
              x2={CENTER.x}
              y2={CENTER.y}
              style={{ ['--i' as string]: index }}
            />
          ))}
        </g>

        {REPORTS.map((report, index) => (
          <g key={index} className="sf-report" style={{ ['--i' as string]: index }}>
            <circle cx={report.x} cy={report.y} r="13" fill="var(--primary-soft)" />
            <circle
              cx={report.x}
              cy={report.y}
              r="6.5"
              fill="var(--primary)"
              stroke="var(--surface)"
              strokeWidth="2.5"
            />
          </g>
        ))}

        <g className="sf-signal">
          <circle
            className="sf-ripple"
            cx={CENTER.x}
            cy={CENTER.y}
            r="30"
            fill="none"
            stroke="var(--accent-to)"
          />
          <circle
            className="sf-ripple sf-ripple-late"
            cx={CENTER.x}
            cy={CENTER.y}
            r="30"
            fill="none"
            stroke="var(--accent-from)"
          />
          <circle cx={CENTER.x} cy={CENTER.y} r="30" fill="url(#sf-signal)" />
          <circle cx={CENTER.x} cy={CENTER.y - 3} r="9" fill="#fff" />
          <path
            d={`M${CENTER.x - 9} ${CENTER.y + 1} L${CENTER.x} ${CENTER.y + 15} L${CENTER.x + 9} ${CENTER.y + 1}`}
            fill="#fff"
          />
          <circle cx={CENTER.x} cy={CENTER.y - 3} r="3.5" fill="var(--accent-from)" />
        </g>
      </svg>

      <figcaption className="sf-card glass absolute right-[2%] bottom-[4%] w-56 rounded-2xl p-3.5 text-left shadow-[var(--shadow-card)] sm:right-[-2%]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">{t('landing.visual.cardTitle')}</span>
          <span className="rounded-md bg-danger-soft px-1.5 py-0.5 text-[11px] font-medium text-danger">
            {t('landing.visual.cardStatus')}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted">{t('landing.visual.cardMeta')}</p>
        <div className="mt-2.5 flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: 7 }, (_, index) => (
            <span
              key={index}
              className="size-2 rounded-full bg-primary"
              style={{ opacity: 0.35 + index * 0.1 }}
            />
          ))}
        </div>
      </figcaption>
    </figure>
  );
};
