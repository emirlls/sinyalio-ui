import { useTranslation } from 'react-i18next';

/** Where problems cluster in the drawing (520 × 360), and how strongly: the radius grows with the intensity. */
const SPOTS = [
  { x: 210, y: 150, r: 92, opacity: 1 },
  { x: 300, y: 196, r: 64, opacity: 0.9 },
  { x: 128, y: 252, r: 50, opacity: 0.7 },
  { x: 404, y: 96, r: 46, opacity: 0.65 },
  { x: 410, y: 276, r: 36, opacity: 0.55 },
  { x: 92, y: 84, r: 30, opacity: 0.45 },
] as const;

/** A heat view in miniature: the same street grid as the map, with warm patches where reports pile up. */
export const HeatGlance = () => {
  const { t } = useTranslation();

  return (
    <figure
      className="heat-glance glass overflow-hidden rounded-3xl p-3"
      aria-label={t('landing.heat.visualLabel')}
    >
      <svg viewBox="0 0 520 360" className="h-auto w-full rounded-2xl bg-surface" role="presentation">
        <defs>
          <radialGradient id="hg-spot">
            <stop offset="0%" stopColor="var(--danger)" stopOpacity="0.9" />
            <stop offset="35%" stopColor="var(--warning)" stopOpacity="0.7" />
            <stop offset="70%" stopColor="var(--info)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--info)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g fill="var(--surface-3)" opacity="0.8">
          <rect x="24" y="24" width="110" height="44" rx="6" />
          <rect x="160" y="24" width="150" height="70" rx="6" />
          <rect x="336" y="24" width="160" height="40" rx="6" />
          <rect x="24" y="110" width="80" height="96" rx="6" />
          <rect x="250" y="120" width="90" height="50" rx="6" />
          <rect x="366" y="130" width="130" height="90" rx="6" />
          <rect x="24" y="290" width="130" height="46" rx="6" />
          <rect x="180" y="240" width="120" height="96" rx="6" />
          <rect x="326" y="250" width="70" height="86" rx="6" />
        </g>
        <g stroke="var(--border-strong)" strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M0 92 C160 86 340 100 520 90" />
          <path d="M0 226 C170 220 330 236 520 230" />
          <path d="M146 0 C152 120 140 240 162 360" />
          <path d="M352 0 C346 120 358 240 350 360" />
        </g>
        <path
          d="M0 170 C110 182 210 130 300 150 S450 200 520 182"
          stroke="var(--accent)"
          strokeOpacity="0.3"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
        />
        <g className="mix-blend-multiply dark:mix-blend-screen">
          {SPOTS.map((spot, index) => (
            <circle
              key={index}
              className="hg-spot"
              cx={spot.x}
              cy={spot.y}
              r={spot.r}
              fill="url(#hg-spot)"
              opacity={spot.opacity}
              style={{ ['--i' as string]: index }}
            />
          ))}
        </g>
      </svg>
      <figcaption className="flex items-center gap-3 px-1 pt-3 text-xs text-muted">
        <span>{t('landing.heat.low')}</span>
        <span
          className="h-1.5 flex-1 rounded-full"
          style={{ background: 'linear-gradient(90deg, var(--info), var(--warning), var(--danger))' }}
          aria-hidden="true"
        />
        <span>{t('landing.heat.high')}</span>
      </figcaption>
    </figure>
  );
};
