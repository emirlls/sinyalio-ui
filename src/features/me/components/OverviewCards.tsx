import { Bell, ClipboardList, FileClock, FilePen, MessageSquareCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { usePermissions } from '@/features/auth/queries';
import { confirmedSignalsPath, paths } from '@/shared/config/paths';
import { ReportPermissions } from '@/shared/domain/permissions';
import { useMyOverview } from '../queries';

/** Product spec §11.2 "Genel bakış": the person's own reports and participation, each linking to its list. */
export function OverviewCards() {
  const { t } = useTranslation();
  const { hasAll } = usePermissions();
  const overview = useMyOverview(hasAll(ReportPermissions.Default));
  if (!overview.data) return null;
  const o = overview.data;

  return (
    <section
      aria-label={t('me.overview.title')}
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
    >
      <Tile to={paths.myReports} icon={<FilePen />} label={t('me.overview.drafts')} value={o.draftCount} />
      <Tile
        to={paths.myReports}
        icon={<FileClock />}
        label={t('me.overview.inReview')}
        value={o.inReviewCount}
      />
      <Tile
        to={paths.myReports}
        icon={<ClipboardList />}
        label={t('me.overview.published')}
        value={o.publishedCount}
      />
      <Tile
        to={paths.following}
        icon={<Bell />}
        label={t('me.overview.following')}
        value={o.followingCount}
      />
      <Tile
        to={confirmedSignalsPath}
        icon={<MessageSquareCheck />}
        label={t('me.overview.confirmations')}
        value={o.confirmationCount}
      />
    </section>
  );
}

function Tile({ to, icon, label, value }: { to?: string; icon: ReactNode; label: string; value: number }) {
  const body = (
    <>
      <span className="text-muted [&_svg]:size-4">{icon}</span>
      <span className="mt-2 block font-display text-2xl font-semibold tabular-nums">{value}</span>
      <span className="block text-sm text-muted">{label}</span>
    </>
  );
  const className = 'rounded-2xl border border-border bg-surface p-4 shadow-card';
  return to ? (
    <Link to={to} className={`${className} transition hover:border-border-strong`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
