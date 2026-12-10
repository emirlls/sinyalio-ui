import { Landmark } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/shared/lib/datetime';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import type { InstitutionUpdate } from '../types';
import { InstitutionStatusBadge } from './InstitutionStatusBadge';

/** Product spec §11.1: what responsible institutions publicly said they are doing, newest first. */
export function InstitutionUpdatesCard({ updates }: { updates: InstitutionUpdate[] }) {
  const { t } = useTranslation();
  if (updates.length === 0) return null;
  return (
    <Card>
      <CardHeader icon={<Landmark />} title={t('signals.institution.title')} />
      <CardContent>
        <ol className="space-y-4">
          {updates.map((update) => (
            <li key={`${update.organizationName}-${update.creationTime}`} className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{update.organizationName}</span>
                <InstitutionStatusBadge status={update.status} />
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-line">{update.summary}</p>
              <p className="text-xs text-subtle">{formatDateTime(update.creationTime)}</p>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
