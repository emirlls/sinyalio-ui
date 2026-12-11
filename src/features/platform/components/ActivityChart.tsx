import { useTranslation } from 'react-i18next';
import type { ActivityBucket, DashboardPeriod } from '../types';
import { DashboardPeriod as Period } from '../types';

const WIDTH = 600;
const HEIGHT = 200;
const PAD = 8;

type Series = 'reports' | 'confirmations' | 'newUsers';

const points = (buckets: ActivityBucket[], series: Series, max: number) =>
  buckets.map((b, i) => {
    const x = buckets.length === 1 ? WIDTH / 2 : PAD + (i / (buckets.length - 1)) * (WIDTH - 2 * PAD);
    const y = HEIGHT - PAD - (b[series] / max) * (HEIGHT - 2 * PAD);
    return [x, y] as const;
  });

const line = (pts: readonly (readonly [number, number])[]) =>
  pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/** Reports as a filled area, confirmations and sign-ups as lines; drawn in SVG, no chart library. */
export function ActivityChart({ buckets, period }: { buckets: ActivityBucket[]; period: DashboardPeriod }) {
  const { t, i18n } = useTranslation();
  const max = Math.max(1, ...buckets.flatMap((b) => [b.reports, b.confirmations, b.newUsers]));
  const reports = points(buckets, 'reports', max);
  const area = reports.length
    ? `${line(reports)} L${reports[reports.length - 1][0]},${HEIGHT - PAD} L${reports[0][0]},${HEIGHT - PAD} Z`
    : '';
  const format = new Intl.DateTimeFormat(
    i18n.language,
    period === Period.Year ? { month: 'short' } : { day: 'numeric', month: 'short' },
  );
  const first = buckets[0];
  const last = buckets[buckets.length - 1];
  const legend: { key: Series; className: string }[] = [
    { key: 'reports', className: 'bg-accent-gradient' },
    { key: 'confirmations', className: 'bg-success' },
    { key: 'newUsers', className: 'bg-warning' },
  ];

  return (
    <figure className="flex h-full flex-col">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="ring-in h-48 w-full flex-1"
        role="img"
        aria-label={t('platformDashboard.activity.label')}
      >
        <defs>
          <linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-from)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--accent-to)" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="activity-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent-from)" />
            <stop offset="100%" stopColor="var(--accent-to)" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1="0"
            x2={WIDTH}
            y1={HEIGHT * f}
            y2={HEIGHT * f}
            stroke="var(--border)"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path d={area} fill="url(#activity-fill)" />
        <path
          d={line(reports)}
          fill="none"
          stroke="url(#activity-stroke)"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={line(points(buckets, 'confirmations', max))}
          fill="none"
          stroke="var(--success)"
          strokeWidth="1.75"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={line(points(buckets, 'newUsers', max))}
          fill="none"
          stroke="var(--warning)"
          strokeWidth="1.75"
          strokeDasharray="4 4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-subtle">
        <span>{first && format.format(new Date(first.date))}</span>
        <span>{last && format.format(new Date(last.date))}</span>
      </div>
      <figcaption className="mt-2 flex flex-wrap gap-4 text-xs text-muted">
        {legend.map((l) => (
          <span key={l.key} className="inline-flex items-center gap-1.5">
            <span className={`h-2 w-4 rounded-full ${l.className}`} aria-hidden="true" />
            {t(`platformDashboard.activity.${l.key}`)}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
