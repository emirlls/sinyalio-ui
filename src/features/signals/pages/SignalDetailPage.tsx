import { MapPinPlus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { useIsAuthenticated } from '@/features/auth/queries';
import { useCategories } from '@/features/categories/queries';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { loginWithReturn, paths } from '@/shared/config/paths';
import { ReportPermissions, SignalPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate, formatDateTime } from '@/shared/lib/datetime';
import { MapView } from '@/shared/map/MapView';
import { ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Pagination } from '@/shared/ui/Pagination';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState, PageHeader } from '@/shared/ui/States';
import { FlagReportButton } from '../components/FlagReportButton';
import { InstitutionStatusBadge } from '../components/InstitutionStatusBadge';
import { InstitutionUpdatesCard } from '../components/InstitutionUpdatesCard';
import { ParticipationCard } from '../components/ParticipationCard';
import { SignalStatusBadge } from '../components/SignalStatusBadge';
import { useSignal, useSignalReports } from '../queries';
import { InstitutionStatus, type Signal } from '../types';

export default function SignalDetailPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const signal = useSignal(id);
  useDocumentTitle(signal.data?.title ?? t('signals.exploreTitle'));

  if (signal.isPending) return <PageLoader />;
  if (signal.isError) return <ErrorState error={signal.error} onRetry={() => signal.refetch()} />;
  return <SignalDetail signal={signal.data} />;
}

/** Spec §11.1: what the problem is, how widely it is shared and where, roughly; never who or exactly where. */
function SignalDetail({ signal }: { signal: Signal }) {
  const { t } = useTranslation();
  return (
    <>
      <PageHeader
        title={signal.title}
        eyebrow={
          <span className="flex flex-wrap gap-2">
            <SignalStatusBadge status={signal.status} />
            {signal.institutionStatus !== InstitutionStatus.None && (
              <InstitutionStatusBadge status={signal.institutionStatus} />
            )}
          </span>
        }
        back={{ to: paths.explore, label: t('signals.back') }}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {signal.summary && (
            <Card>
              <CardContent className="pt-6">
                <p className="leading-relaxed whitespace-pre-line">{signal.summary}</p>
              </CardContent>
            </Card>
          )}
          <InstitutionUpdatesCard updates={signal.institutionUpdates} />
          <Timeline signal={signal} />
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader title={signal.areaPath} description={t('signals.approximate')} />
            <CardContent className="space-y-5">
              <MapView point={signal} label={signal.areaPath} />
              <SignalFacts signal={signal} />
            </CardContent>
          </Card>
          <JoinCard signalId={signal.id} />
        </div>
      </div>
    </>
  );
}

function SignalFacts({ signal }: { signal: Signal }) {
  const { t } = useTranslation();
  const categories = useCategories();
  const facts: [string, ReactNode][] = [
    [t('signals.facts.category'), categories.data?.find((c) => c.id === signal.categoryId)?.displayName],
    [t('signals.facts.reports'), signal.reportCount],
    [t('signals.facts.contributors'), signal.contributorCount],
    [t('signals.facts.confirmations'), signal.confirmationCount],
    [t('signals.facts.resolvedVotes'), signal.resolvedVoteCount],
    [t('signals.facts.firstSeen'), formatDateTime(signal.firstObservedAt)],
    [t('signals.facts.lastSeen'), formatDateTime(signal.lastObservedAt)],
  ];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {facts.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The public reports, newest first; private ones only add to the count. */
function Timeline({ signal }: { signal: Signal }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const reports = useSignalReports(signal.id, page);
  const hidden = reports.data ? signal.reportCount - reports.data.totalCount : 0;

  return (
    <Card>
      <CardHeader title={t('signals.timeline')} />
      <CardContent className="space-y-4">
        {reports.isPending ? (
          <PageLoader />
        ) : reports.isError ? (
          <ErrorState error={reports.error} onRetry={() => reports.refetch()} />
        ) : reports.data.items.length === 0 ? (
          <p className="text-sm text-muted">{t('signals.timelineEmpty')}</p>
        ) : (
          <ol className="space-y-5">
            {reports.data.items.map((report) => (
              <li key={report.id} className="border-l-2 border-primary/40 pl-4">
                <p className="text-xs text-muted">
                  {formatDate(report.observedAt)} · {report.areaPath}
                </p>
                <p className="mt-1 font-medium">{report.title}</p>
                <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-muted">
                  {report.description}
                </p>
                <Can permission={SignalPermissions.Default}>
                  <div className="mt-1 -ml-2">
                    <FlagReportButton report={report} />
                  </div>
                </Can>
              </li>
            ))}
          </ol>
        )}
        {hidden > 0 && <p className="text-xs text-subtle">{t('signals.hiddenCount', { count: hidden })}</p>}
        {reports.data && (
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={reports.data.totalCount}
            onPageChange={setPage}
          />
        )}
      </CardContent>
    </Card>
  );
}

/** Guests are invited to join; signed-in people answer, follow, and get a shortcut to report it too. */
function JoinCard({ signalId }: { signalId: string }) {
  const { t } = useTranslation();
  const location = useLocation();
  const authenticated = useIsAuthenticated();

  if (authenticated) {
    return (
      <>
        <Can permission={SignalPermissions.Default}>
          <ParticipationCard signalId={signalId} />
        </Can>
        <Can permission={ReportPermissions.Manage}>
          <ButtonLink to={paths.newReport} variant="secondary" className="w-full">
            <MapPinPlus /> {t('signals.reportToo')}
          </ButtonLink>
        </Can>
      </>
    );
  }

  return (
    <Card>
      <CardHeader title={t('signals.joinTitle')} description={t('signals.joinText')} />
      <CardContent className="flex flex-wrap gap-2">
        <ButtonLink to={loginWithReturn(location.pathname, 'register')}>{t('auth.createAccount')}</ButtonLink>
        <ButtonLink to={loginWithReturn(location.pathname)} variant="secondary">
          {t('auth.signIn')}
        </ButtonLink>
      </CardContent>
    </Card>
  );
}
